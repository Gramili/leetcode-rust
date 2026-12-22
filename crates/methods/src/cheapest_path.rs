//! Najjeftiniji put: kroz korake redom, kroz mrežu napred, ili u svim
//! smerovima. Svaka funkcija vraća cenu i sam put, ili `None` ako puta nema.
//! U cenu ulaze sva polja puta, i prvo i poslednje.
//!
//! Cene su celi brojevi (pare, sekunde). `f64` nema `Ord`, pa ga umotaj u tip
//! koji poredi preko `total_cmp`.

use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::ops::Add;

/// U svakom koraku se bira jedna mogućnost (varijanta, radnik, kolona šava).
/// `cost[korak][mogućnost]` je njena cena, a `from(korak, mogućnost)` daje
/// prethodne mogućnosti iz kojih sme da se pređe, sa cenom prelaza. Vraća
/// cenu i izabranu mogućnost za svaki korak. Cene smeju da budu negativne.
///
/// Kad postoji zatečeno stanje ili je u prvom koraku nešto zabranjeno, dodaj
/// ispred svega korak sa jednom mogućnošću cene nula: `from(1, _)` tada kaže
/// šta sme na početku i koliko košta.
///
/// Vreme je broj dozvoljenih prelaza (koraci · m², kad su svi dozvoljeni), a
/// memorija jedan `usize` za svaku mogućnost u svakom koraku, zbog puta.
pub fn through_stages<C, I>(
    cost: &[Vec<C>],
    from: impl Fn(usize, usize) -> I,
) -> Option<(C, Vec<usize>)>
where
    C: Copy + Ord + Add<Output = C>,
    I: IntoIterator<Item = (usize, C)>,
{
    let first = cost.first()?;
    let mut best: Vec<Option<C>> = first.iter().copied().map(Some).collect();
    // came[korak - 1][mogućnost] je izbor iz prethodnog koraka.
    let mut came: Vec<Vec<usize>> = Vec::with_capacity(cost.len() - 1);
    for (stage, row) in cost.iter().enumerate().skip(1) {
        let (next, origin) = row
            .iter()
            .enumerate()
            .map(|(option, &here)| {
                from(stage, option)
                    .into_iter()
                    .filter_map(|(before, extra)| Some((best[before]? + extra, before)))
                    .min()
                    .map_or((None, 0), |(sum, before)| (Some(sum + here), before))
            })
            .unzip();
        best = next;
        came.push(origin);
    }
    let reached = best.iter().enumerate();
    let (total, mut at) = reached.filter_map(|(i, sum)| Some(((*sum)?, i))).min()?;
    // Put se čita otpozadi, jer svako polje zna samo odakle se došlo.
    let mut path = vec![at];
    for origin in came.iter().rev() {
        at = origin[at];
        path.push(at);
    }
    path.reverse();
    Some((total, path))
}

/// Od gornjeg levog do donjeg desnog polja, samo desno i dole. `cost` vraća
/// `None` za zabranjeno polje. Cene smeju da budu negativne. O(redova ·
/// kolona) vremena; jedan red zbirova i bajt po polju za put.
pub fn forward<C: Copy + Ord + Add<Output = C>>(
    rows: usize,
    columns: usize,
    cost: impl Fn(usize, usize) -> Option<C>,
) -> Option<(C, Vec<(usize, usize)>)> {
    let mut best: Vec<Option<C>> = vec![None; columns];
    let mut from_left = vec![false; rows * columns];
    for row in 0..rows {
        let mut left: Option<C> = None;
        for column in 0..columns {
            // best[column] je još zbir iz reda iznad.
            let above = best[column];
            let sideways = match (left, above) {
                (Some(left), Some(above)) => left < above,
                (left, _) => left.is_some(),
            };
            let before = if sideways { left } else { above };
            let start = row == 0 && column == 0;
            left = cost(row, column).and_then(|here| match before {
                Some(sum) => Some(sum + here),
                None => start.then_some(here),
            });
            best[column] = left;
            from_left[row * columns + column] = sideways;
        }
    }
    let total = (*best.last()?)?;
    let (mut row, mut column) = (rows - 1, columns - 1);
    let mut path = vec![(row, column)];
    while (row, column) != (0, 0) {
        if from_left[row * columns + column] {
            column -= 1;
        } else {
            row -= 1;
        }
        path.push((row, column));
    }
    path.reverse();
    Some((total, path))
}

/// Od `start` do `goal`, u sva četiri smera (Dajkstra). `None` je zabranjeno
/// polje, a mesto van mreže se računa kao zabranjeno. Cene ne smeju da budu
/// negativne, što tip i obezbeđuje. O(n log n) za n polja.
pub fn any_direction(
    rows: usize,
    columns: usize,
    start: (usize, usize),
    goal: (usize, usize),
    cost: impl Fn(usize, usize) -> Option<u64>,
) -> Option<(u64, Vec<(usize, usize)>)> {
    const UNSEEN: u64 = u64::MAX;
    let id = |(row, column): (usize, usize)| row * columns + column;
    let inside = |(row, column): (usize, usize)| row < rows && column < columns;
    if !inside(start) || !inside(goal) {
        return None;
    }
    let first = cost(start.0, start.1)?;
    let mut best = vec![UNSEEN; rows * columns];
    let mut came = vec![usize::MAX; rows * columns];
    best[id(start)] = first;
    let mut waiting = BinaryHeap::from([Reverse((first, id(start)))]);
    while let Some(Reverse((sum, at))) = waiting.pop() {
        if at == id(goal) {
            let steps = std::iter::successors(Some(at), |&at| {
                Some(came[at]).filter(|&before| before != usize::MAX)
            });
            let mut path: Vec<_> = steps.map(|at| (at / columns, at % columns)).collect();
            path.reverse();
            return Some((sum, path));
        }
        // Isto polje može da čeka više puta; vredi samo najjeftinije.
        if sum > best[at] {
            continue;
        }
        let (row, column) = (at / columns, at % columns);
        let around = [
            (row.wrapping_sub(1), column),
            (row + 1, column),
            (row, column.wrapping_sub(1)),
            (row, column + 1),
        ];
        for (row, column) in around {
            if !inside((row, column)) {
                continue;
            }
            let Some(here) = cost(row, column) else {
                continue;
            };
            let (next, total) = (id((row, column)), sum + here);
            if total < best[next] {
                best[next] = total;
                came[next] = at;
                waiting.push(Reverse((total, next)));
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 = self
                .0
                .wrapping_mul(6_364_136_223_846_793_005)
                .wrapping_add(1);
            (self.0 >> 33) % limit
        }
    }

    #[test]
    fn stages_match_brute_force() {
        fn all(cost: &[Vec<i64>], stage: usize, before: usize) -> Option<i64> {
            if stage == cost.len() {
                return Some(0);
            }
            (0..cost[stage].len())
                .filter(|&at| stage == 0 || at.abs_diff(before) <= 1)
                .filter_map(|at| {
                    let switch = if stage > 0 && at != before { 2 } else { 0 };
                    Some(cost[stage][at] + switch + all(cost, stage + 1, at)?)
                })
                .min()
        }
        let mut random = Random(5);
        for _ in 0..200 {
            let stages = 1 + random.below(5) as usize;
            let cost: Vec<Vec<i64>> = (0..stages)
                .map(|_| {
                    (0..1 + random.below(4))
                        .map(|_| random.below(20) as i64 - 9)
                        .collect()
                })
                .collect();
            let from = |stage: usize, at: usize| {
                let near = at.saturating_sub(1)..(at + 2).min(cost[stage - 1].len());
                near.map(move |before| (before, if before == at { 0 } else { 2 }))
            };
            let found = through_stages(&cost, from);
            assert_eq!(found.as_ref().map(|f| f.0), all(&cost, 0, 0));
            if let Some((total, path)) = found {
                let cells: i64 = path.iter().enumerate().map(|(s, &at)| cost[s][at]).sum();
                let switches = path.windows(2).filter(|w| w[0] != w[1]).count() as i64;
                assert_eq!(cells + 2 * switches, total);
            }
        }
        assert_eq!(through_stages(&[] as &[Vec<i64>], |_, _| []), None);
    }

    /// Bez zabrana i unazad, pa isti put mora da važi i za proveru.
    #[test]
    fn grids_match_brute_force() {
        type Grid = Vec<Vec<Option<u64>>>;
        fn ahead(grid: &Grid, row: usize, column: usize) -> Option<u64> {
            let here = (*grid.get(row)?.get(column)?)?;
            if row + 1 == grid.len() && column + 1 == grid[0].len() {
                return Some(here);
            }
            let next = [ahead(grid, row + 1, column), ahead(grid, row, column + 1)];
            Some(here + next.into_iter().flatten().min()?)
        }
        /// Popuštanje dok ima promene; sporo, ali očigledno tačno.
        fn relaxed(grid: &Grid) -> Option<u64> {
            let (rows, columns) = (grid.len(), grid[0].len());
            let mut best = vec![vec![None; columns]; rows];
            best[0][0] = grid[0][0];
            for _ in 0..rows * columns {
                for row in 0..rows {
                    for column in 0..columns {
                        let Some(here) = grid[row][column] else {
                            continue;
                        };
                        for (r, c) in (0..rows).flat_map(|r| (0..columns).map(move |c| (r, c))) {
                            if r.abs_diff(row) + c.abs_diff(column) == 1 {
                                let sum: Option<u64> = best[r][c].map(|s: u64| s + here);
                                best[row][column] =
                                    [best[row][column], sum].into_iter().flatten().min();
                            }
                        }
                    }
                }
            }
            best[rows - 1][columns - 1]
        }
        let mut random = Random(7);
        for _ in 0..200 {
            let (rows, columns) = (1 + random.below(4) as usize, 1 + random.below(4) as usize);
            let grid: Grid = (0..rows)
                .map(|_| {
                    (0..columns)
                        .map(|_| (random.below(5) > 0).then(|| random.below(10)))
                        .collect()
                })
                .collect();
            let found = forward(rows, columns, |r, c| grid[r][c]);
            assert_eq!(found.as_ref().map(|f| f.0), ahead(&grid, 0, 0));
            if let Some((total, path)) = found {
                assert_eq!(
                    path.iter().map(|&(r, c)| grid[r][c].unwrap()).sum::<u64>(),
                    total
                );
                assert_eq!((path[0], path.len()), ((0, 0), rows + columns - 1));
            }

            let goal = (rows - 1, columns - 1);
            let found = any_direction(rows, columns, (0, 0), goal, |r, c| grid[r][c]);
            assert_eq!(found.as_ref().map(|f| f.0), relaxed(&grid));
            if let Some((total, path)) = found {
                assert_eq!(
                    path.iter().map(|&(r, c)| grid[r][c].unwrap()).sum::<u64>(),
                    total
                );
                assert!(
                    path.windows(2)
                        .all(|w| w[0].0.abs_diff(w[1].0) + w[0].1.abs_diff(w[1].1) == 1)
                );
            }
        }
        assert_eq!(forward(0, 0, |_, _| Some(1)), None);
        assert_eq!(any_direction(2, 2, (0, 0), (2, 0), |_, _| Some(1)), None);
    }

    /// Pet linija za pakovanje bi bilo isto; ovde su dve, a druga već radi.
    #[test]
    fn starting_state_is_an_extra_stage() {
        let cost = [vec![0], vec![5, 9], vec![5, 6]];
        let switch = 3;
        let from = |stage, at| match stage {
            1 => vec![(0, if at == 1 { 0 } else { switch })],
            _ => (0..2)
                .map(|b| (b, if b == at { 0 } else { switch }))
                .collect(),
        };
        assert_eq!(through_stages(&cost, from), Some((13, vec![0, 0, 0])));
    }

    #[test]
    fn greedy_would_be_wrong() {
        // Jeftin prvi korak (1) vodi u skupo polje (100).
        let cost = [vec![2, 1], vec![3, 100]];
        let same = |_, at| [(at, 0)];
        assert_eq!(through_stages(&cost, same), Some((5, vec![0, 0])));
    }
}
