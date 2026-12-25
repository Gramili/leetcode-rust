//! Stavke koje zajedno daju tačno zadat zbir.

/// Najmanje komada čiji je zbir `total`, kad svake veličine ima koliko god treba.
/// Vraća broj komada za svaku veličinu, ili `None` kad zbir ne može da se sastavi.
/// Vreme je `sizes.len() * total`, a memorija četiri bajta po jedinici zbira.
pub fn fewest_items(sizes: &[usize], total: usize) -> Option<Vec<usize>> {
    const NONE: u32 = u32::MAX;
    let mut least = vec![NONE; total + 1];
    least[0] = 0;
    for &size in sizes.iter().filter(|&&s| s > 0 && s <= total) {
        // Deo po deo dužine `size`: čita se samo ono što je već gotovo.
        for start in (size..=total).step_by(size) {
            let (done, rest) = least.split_at_mut(start);
            for (to, from) in rest.iter_mut().zip(&done[start - size..]) {
                // NONE ostaje NONE, bez prelivanja.
                *to = (*to).min(from.saturating_add(1));
            }
        }
    }
    if least[total] == NONE {
        return None;
    }
    // Izbor se čita unazad: komad je onaj posle kog treba tačno jedan manje.
    let mut counts = vec![0; sizes.len()];
    let mut left = total;
    while left > 0 {
        let fits = |&s: &usize| s > 0 && s <= left && least[left - s] == least[left] - 1;
        let at = sizes.iter().position(fits)?;
        counts[at] += 1;
        left -= sizes[at];
    }
    Some(counts)
}

/// Svi izbori stavki čiji je zbir `total`, svaka stavka najviše jednom. `visit` dobija
/// mesta izabranih stavki, rastuće; kad vrati `false`, traženje staje.
///
/// Tabela dostižnih zbirova odbaci svaku granu bez rešenja, pa se plaća samo ono što
/// se i nađe. Memorija je `items.len() * total / 8` bajtova. Stavke od nule se preskaču.
pub fn each_choice(items: &[usize], total: usize, mut visit: impl FnMut(&[usize]) -> bool) {
    let words = total / 64 + 1;
    let n = items.len();
    // Red `i`: bit `s` kaže da stavke od `i` do kraja mogu da daju zbir `s`.
    let mut reach = vec![0u64; (n + 1) * words];
    reach[n * words] = 1;
    for i in (0..n).rev() {
        let (row, next) = reach[i * words..(i + 2) * words].split_at_mut(words);
        row.copy_from_slice(next);
        let (skip, shift) = (items[i] / 64, items[i] % 64);
        if items[i] == 0 || skip >= words {
            continue;
        }
        for (k, to) in row.iter_mut().enumerate().skip(skip) {
            *to |= next[k - skip] << shift;
            if shift > 0 && k > skip {
                *to |= next[k - skip - 1] >> (64 - shift);
            }
        }
    }
    let can = |i: usize, sum: usize| reach[i * words + sum / 64] >> (sum % 64) & 1 == 1;
    if !can(0, total) {
        return;
    }
    // Obilazak bez rekurzije: `path` su uzete stavke, `i` sledeća o kojoj se odlučuje.
    let (mut path, mut i, mut left) = (Vec::new(), 0, total);
    loop {
        if left == 0 {
            if !visit(&path) {
                return;
            }
        } else if items[i] > 0 && items[i] <= left && can(i + 1, left - items[i]) {
            path.push(i);
            left -= items[i];
            i += 1;
            continue;
        } else if can(i + 1, left) {
            i += 1;
            continue;
        }
        // Nazad: poslednja uzeta stavka se preskače, ako i bez nje može.
        loop {
            let Some(last) = path.pop() else { return };
            left += items[last];
            if can(last + 1, left) {
                i = last + 1;
                break;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn random() -> impl FnMut(usize) -> usize {
        let mut seed = 13u64;
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    #[test]
    fn largest_first_would_fail() {
        assert_eq!(fewest_items(&[4, 5, 7], 13), Some(vec![2, 1, 0]));
        assert_eq!(fewest_items(&[2, 4], 7), None);
        assert_eq!(fewest_items(&[3], 0), Some(vec![0]));
        assert_eq!(fewest_items(&[], 5), None);
        assert_eq!(fewest_items(&[0, 9], 5), None);
    }

    #[test]
    fn fewest_matches_plain_table() {
        let mut below = random();
        for _ in 0..300 {
            let sizes: Vec<usize> = (0..1 + below(5)).map(|_| 1 + below(20)).collect();
            let total = below(90);
            let mut plain = vec![Some(0)];
            for sum in 1..=total {
                let best = sizes
                    .iter()
                    .filter(|&&s| s <= sum)
                    .filter_map(|&s| plain[sum - s])
                    .min();
                plain.push(best.map(|b: usize| b + 1));
            }
            let counts = fewest_items(&sizes, total);
            assert_eq!(counts.as_ref().map(|c| c.iter().sum()), plain[total]);
            if let Some(counts) = counts {
                let sum: usize = counts.iter().zip(&sizes).map(|(c, s)| c * s).sum();
                assert_eq!(sum, total);
            }
        }
    }

    #[test]
    fn choices_match_every_subset() {
        let mut below = random();
        for _ in 0..400 {
            let n = below(11);
            // Mali i veliki brojevi, da se pređe i preko granice reči od 64 bita.
            let limit = [4, 30, 200][below(3)];
            let items: Vec<usize> = (0..n).map(|_| below(limit)).collect();
            let total = 1 + below(limit * 3);
            let mut found = Vec::new();
            each_choice(&items, total, |c| {
                found.push(c.to_vec());
                true
            });
            let mut expected: Vec<Vec<usize>> = (0u32..1 << n)
                .map(|mask| (0..n).filter(|i| mask >> i & 1 == 1).collect::<Vec<_>>())
                .filter(|c| c.iter().map(|&i| items[i]).sum::<usize>() == total)
                .filter(|c| c.iter().all(|&i| items[i] > 0))
                .collect();
            found.sort();
            expected.sort();
            assert_eq!(found, expected);
        }
    }

    #[test]
    fn stops_when_told() {
        let mut calls = 0;
        each_choice(&[1; 40], 20, |_| {
            calls += 1;
            calls < 3
        });
        assert_eq!(calls, 3);
        let mut empty = Vec::new();
        each_choice(&[5, 6], 0, |c| {
            empty.push(c.to_vec());
            true
        });
        assert_eq!(empty, [Vec::<usize>::new()]);
    }
}
