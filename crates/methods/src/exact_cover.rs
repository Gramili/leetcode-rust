//! Da li delovi tačno pokrivaju celinu, bez rupe i bez preklapanja; ako ne,
//! gde je greška.
//!
//! Svi opsezi su poluotvoreni: početak pripada opsegu, a kraj ne. Granicu
//! „do uključivo“ pre poziva pretvori u prvu sledeću vrednost.

use std::collections::BTreeMap;

/// Prva nađena greška. Brojevi su indeksi delova u ulazu.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Fault<G> {
    /// Kraj dela nije iza početka.
    Empty(usize),
    /// Deo izlazi iz celine.
    Outside(usize),
    Overlap(usize, usize),
    /// Mesto koje niko ne pokriva.
    Gap(G),
}

pub type Span<T> = (T, T);
/// (opseg po x, opseg po y)
pub type Area<T> = (Span<T>, Span<T>);

/// Jedna osa: smene, razredi po iznosu, periodi važenja. O(n log n).
pub fn check_line<T: Copy + Ord>(parts: &[Span<T>], whole: Span<T>) -> Result<(), Fault<Span<T>>> {
    for (row, &(from, to)) in parts.iter().enumerate() {
        fits(row, from, to, whole)?;
    }
    let mut order: Vec<usize> = (0..parts.len()).collect();
    order.sort_by_key(|&row| parts[row]);
    let (mut covered_to, mut previous) = (whole.0, 0);
    for row in order {
        let (from, to) = parts[row];
        if from < covered_to {
            return Err(Fault::Overlap(previous, row));
        }
        if from > covered_to {
            return Err(Fault::Gap((covered_to, from)));
        }
        (covered_to, previous) = (to, row);
    }
    if covered_to < whole.1 {
        return Err(Fault::Gap((covered_to, whole.1)));
    }
    Ok(())
}

/// Dve ose: cena po datumu i količini, premija po starosti i iznosu. Deo i
/// celina su (opseg po x, opseg po y). Uspravna linija ide po x. O(n log n).
///
/// Vraćena rupa je stvarno prazna, ali ne mora da bude cela: može da se
/// nastavi desno od vraćenog dela.
pub fn check_area<T: Copy + Ord>(parts: &[Area<T>], whole: Area<T>) -> Result<(), Fault<Area<T>>> {
    let mut events = Vec::with_capacity(2 * parts.len());
    for (row, &(x, y)) in parts.iter().enumerate() {
        fits(row, x.0, x.1, whole.0)?;
        fits(row, y.0, y.1, whole.1)?;
        events.push((x.0, true, row));
        events.push((x.1, false, row));
    }
    // false < true: na istom x se prvo zatvara, pa otvara.
    events.sort_unstable();
    let ((left, right), (low, high)) = whole;
    let first = events.first().map_or(right, |e| e.0);
    if left < first && low < high {
        return Err(Fault::Gap(((left, first), (low, high))));
    }

    // Odsečci koje linija seče: početak -> (kraj, deo). Ne preklapaju se.
    let mut open: BTreeMap<T, (T, usize)> = BTreeMap::new();
    // Samo ovde rupa može da nastane: levo od linije je sve bilo pokriveno.
    let mut suspect = vec![(low, high)];
    let mut stops = events.chunk_by(|a, b| a.0 == b.0).peekable();
    while let Some(stop) = stops.next() {
        for &(_, starts, row) in stop {
            let (from, to) = parts[row].1;
            if !starts {
                open.remove(&from);
                suspect.push((from, to));
                continue;
            }
            // Ako se neki otvoren preklapa, onda se preklapa i poslednji
            // koji počinje ispod kraja novog.
            if let Some((_, &(top, other))) = open.range(..to).next_back()
                && top > from
            {
                return Err(Fault::Overlap(other, row));
            }
            open.insert(from, (to, row));
        }
        let x = stop[0].0;
        let next = stops.peek().map_or(right, |s| s[0].0);
        for (mut at, to) in suspect.drain(..) {
            // Na desnoj ivici celine se sve zatvara, i tu nema provere.
            while x < right && at < to {
                match open.range(..=at).next_back() {
                    Some((_, &(top, _))) if top > at => at = top,
                    _ => {
                        let end = open.range(at..).next().map_or(to, |(&from, _)| from);
                        return Err(Fault::Gap(((x, next), (at, end.min(to)))));
                    }
                }
            }
        }
    }
    Ok(())
}

fn fits<T: Ord, G>(row: usize, from: T, to: T, whole: Span<T>) -> Result<(), Fault<G>> {
    if from >= to {
        return Err(Fault::Empty(row));
    }
    if from < whole.0 || to > whole.1 {
        return Err(Fault::Outside(row));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    type Rect = Area<i32>;

    /// Koliko delova pokriva svako jedinično polje celine 4 × 4.
    fn counts(parts: &[Rect]) -> [[usize; 4]; 4] {
        std::array::from_fn(|x| {
            std::array::from_fn(|y| {
                let (x, y) = (x as i32, y as i32);
                let inside = |p: &&Rect| p.0.0 <= x && x < p.0.1 && p.1.0 <= y && y < p.1.1;
                parts.iter().filter(inside).count()
            })
        })
    }

    #[test]
    fn area_matches_counting_cells() {
        let mut seed = 0x9E37_79B9_7F4A_7C15u64;
        let mut below = |n: u64| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n) as i32
        };
        let (mut good, mut gaps, mut overlaps) = (0, 0, 0);
        for round in 0..60_000 {
            // Sečenjem celine nastaje tačno pokrivanje; u dva od tri kruga
            // se posle toga jedan deo pokvari.
            let mut parts: Vec<Rect> = vec![((0, 4), (0, 4))];
            for _ in 0..below(7) {
                let i = below(parts.len() as u64) as usize;
                let (x, y) = parts[i];
                if below(2) == 0 && x.1 - x.0 > 1 {
                    let cut = x.0 + 1 + below((x.1 - x.0 - 1) as u64);
                    parts[i].0 = (x.0, cut);
                    parts.push(((cut, x.1), y));
                } else if y.1 - y.0 > 1 {
                    let cut = y.0 + 1 + below((y.1 - y.0 - 1) as u64);
                    parts[i].1 = (y.0, cut);
                    parts.push((x, (cut, y.1)));
                }
            }
            if round % 3 > 0 {
                let i = below(parts.len() as u64) as usize;
                let (x, y) = (below(4), below(4));
                let w = 1 + below((4 - x) as u64);
                let h = 1 + below((4 - y) as u64);
                parts[i] = ((x, x + w), (y, y + h));
            }
            let cells = counts(&parts);
            match check_area(&parts, ((0, 4), (0, 4))) {
                Ok(()) => {
                    good += 1;
                    assert!(cells.iter().flatten().all(|&c| c == 1), "{parts:?}");
                }
                Err(Fault::Gap((x, y))) => {
                    gaps += 1;
                    assert!(x.0 < x.1 && y.0 < y.1);
                    for x in x.0..x.1 {
                        for y in y.0..y.1 {
                            assert_eq!(cells[x as usize][y as usize], 0, "{parts:?}");
                        }
                    }
                }
                Err(Fault::Overlap(a, b)) => {
                    overlaps += 1;
                    let both = counts(&[parts[a], parts[b]]);
                    assert!(a != b && both.iter().flatten().any(|&c| c == 2));
                }
                other => panic!("{other:?} za {parts:?}"),
            }
        }
        assert!(good > 1_000 && gaps > 1_000 && overlaps > 1_000);
    }

    #[test]
    fn line_names_the_place() {
        let whole = (0, 24);
        assert_eq!(check_line(&[(8, 16), (0, 8), (16, 24)], whole), Ok(()));
        assert_eq!(
            check_line(&[(0, 8), (9, 24)], whole),
            Err(Fault::Gap((8, 9)))
        );
        assert_eq!(
            check_line(&[(0, 8), (8, 20)], whole),
            Err(Fault::Gap((20, 24)))
        );
        assert_eq!(
            check_line(&[(7, 24), (0, 8)], whole),
            Err(Fault::Overlap(1, 0))
        );
        assert_eq!(check_line(&[(0, 24), (5, 5)], whole), Err(Fault::Empty(1)));
        assert_eq!(check_line(&[(0, 25)], whole), Err(Fault::Outside(0)));
        assert_eq!(check_line(&[], whole), Err(Fault::Gap(whole)));
    }

    #[test]
    fn equal_areas_hide_a_gap() {
        // Zbir površina je 16, kao kod celine, a dva polja su dvaput pokrivena.
        let parts = [((0, 2), (0, 4)), ((2, 4), (0, 3)), ((1, 3), (3, 4))];
        assert_eq!(
            check_area(&parts, ((0, 4), (0, 4))),
            Err(Fault::Overlap(0, 2))
        );
        assert_eq!(
            check_area(&[], ((0, 4), (0, 4))),
            Err(Fault::Gap(((0, 4), (0, 4))))
        );
        assert_eq!(
            check_area(&[((0, 2), (0, 4))], ((0, 4), (0, 4))),
            Err(Fault::Gap(((2, 4), (0, 4))))
        );
    }

    #[test]
    fn same_answers_as_problem_391() {
        let cases: [&[Rect]; 4] = [
            &[((1, 3), (1, 3)), ((3, 4), (1, 3)), ((1, 4), (3, 4))],
            &[((1, 3), (1, 3)), ((1, 4), (2, 4)), ((3, 4), (1, 2))],
            &[((0, 1), (0, 1)), ((2, 3), (0, 1))],
            &[((-3, 0), (-2, 5)), ((0, 9), (-2, 5))],
        ];
        for parts in cases {
            let x = (
                parts.iter().map(|p| p.0.0).min(),
                parts.iter().map(|p| p.0.1).max(),
            );
            let y = (
                parts.iter().map(|p| p.1.0).min(),
                parts.iter().map(|p| p.1.1).max(),
            );
            let whole = ((x.0.unwrap(), x.1.unwrap()), (y.0.unwrap(), y.1.unwrap()));
            let ours = check_area(parts, whole).is_ok();
            for (name, solve) in leetcode_0391_perfect_rectangle::SOLUTIONS {
                let input = parts.iter().map(|p| vec![p.0.0, p.1.0, p.0.1, p.1.1]);
                assert_eq!(solve(input.collect()), ours, "{name}");
            }
        }
    }
}
