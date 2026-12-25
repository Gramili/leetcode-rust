//! LeetCode 322: Coin Change.
//! https://leetcode.com/problems/coin-change/
//!
//! Date su vrednosti kovanica i iznos. Vrati najmanji broj kovanica čiji je
//! zbir tačno taj iznos, ili -1 kad ne može. Svake kovanice ima koliko god
//! treba. Vrednosti ima od 1 do 12, svaka je od 1 do 2^31 - 1, a iznos je od
//! 0 do 10.000.

pub mod bits;
pub mod layers;
pub mod search;
pub mod table;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("search", search::coin_change),
    ("table", table::coin_change),
    ("layers", layers::coin_change),
    ("bits", bits::coin_change),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(coins: &[i32], amount: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(coins.to_vec(), amount);
            assert_eq!(got, expected, "{name}: {coins:?}, {amount}");
        }
    }

    /// Isto, bez isprobavanja: ono za ovakve ulaze traje predugo.
    fn check_without_search(coins: &[i32], amount: i32, expected: i32) {
        for (name, solve) in SOLUTIONS.into_iter().filter(|s| s.0 != "search") {
            let got = solve(coins.to_vec(), amount);
            assert_eq!(got, expected, "{name}: {coins:?}, {amount}");
        }
    }

    /// Nezavisan uzor: skup svih iznosa od tačno 0, 1, 2... kovanica.
    fn by_definition(coins: &[i32], amount: i32) -> i32 {
        let mut sums = BTreeSet::from([0_i64]);
        for count in 0..=amount {
            if sums.contains(&i64::from(amount)) {
                return count;
            }
            sums = sums
                .iter()
                .flat_map(|s| coins.iter().map(move |&c| s + i64::from(c)))
                .filter(|&s| s <= i64::from(amount))
                .collect();
        }
        -1
    }

    /// Prosta tabela, iznos po iznos; uzor za velike ulaze.
    fn by_sum(coins: &[i32], amount: i32) -> i32 {
        let mut fewest: Vec<Option<i32>> = vec![Some(0)];
        for sum in 1..=amount {
            let rests = coins.iter().filter(|&&c| c <= sum);
            let best = rests.filter_map(|c| fewest[(sum - c) as usize]).min();
            fewest.push(best.map(|b| b + 1));
        }
        fewest[amount as usize].unwrap_or(-1)
    }

    fn random() -> impl FnMut(usize) -> i32 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) as usize % limit) as i32
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 5], 11, 3); // 5 + 5 + 1
        check(&[2], 3, -1);
        check(&[1], 0, 0);
    }

    #[test]
    fn greedy_fails() {
        check(&[4, 5, 7], 13, 3); // 7 + 5 ostavi 1, a 5 + 4 + 4 uspe
        check(&[1, 4, 5], 8, 2); // 5 + 1 + 1 + 1 je četiri
        check(&[1, 5, 10, 21, 25], 63, 3); // 21 tri puta
    }

    #[test]
    fn borders() {
        check(&[1], 1, 1);
        check(&[1], 10_000, 10_000);
        check(&[i32::MAX], 0, 0);
        check(&[i32::MAX], 10_000, -1);
        check(&[i32::MAX, 1, i32::MAX - 1], 2, 2);
        check(&[10_000], 10_000, 1);
        check(&[10_000], 9_999, -1);
        check(&[3, 3, 3], 9, 3); // ista vrednost više puta
        // granice reči kod bitova
        for amount in [63, 64, 65, 127, 128, 129] {
            check(
                &[64],
                amount,
                if amount % 64 == 0 { amount / 64 } else { -1 },
            );
            check(&[1, 63], amount, by_sum(&[1, 63], amount));
            check(&[1, 64, 65], amount, by_sum(&[1, 64, 65], amount));
        }
    }

    #[test]
    fn every_small_pair() {
        for a in 1..=12 {
            for b in a..=12 {
                for amount in 0..=40 {
                    let expected = by_definition(&[a, b], amount);
                    assert_eq!(by_sum(&[a, b], amount), expected);
                    check(&[a, b], amount, expected);
                }
            }
        }
    }

    #[test]
    fn small_random() {
        let mut below = random();
        for _ in 0..4_000 {
            let coins: Vec<i32> = (0..=below(5)).map(|_| 1 + below(25)).collect();
            let amount = below(70);
            check(&coins, amount, by_definition(&coins, amount));
        }
    }

    /// Dvanaest vrednosti i iznosi do najvećeg dozvoljenog.
    #[test]
    fn large_random() {
        let mut below = random();
        for round in 0..60 {
            let widest = [12, 100, 1_000, 11_000][round % 4];
            let coins: Vec<i32> = (0..12).map(|_| 1 + below(widest)).collect();
            let amount = 10_000 - below(200);
            check_without_search(&coins, amount, by_sum(&coins, amount));
        }
    }

    /// Bliske vrednosti: posle prvog pokušaja se ništa ne odseca. I same
    /// parne vrednosti za neparan iznos, gde se nikad ništa ne odseca.
    #[test]
    fn hard_for_search() {
        check(&[186, 419, 83, 408], 6_249, 20);
        let near: Vec<i32> = (411..=422).collect();
        check_without_search(&near, 9_864, 24);
        let even: Vec<i32> = (1..=12).map(|x| 2 * x).collect();
        check(&even[8..], 41, -1);
        check_without_search(&even, 9_999, -1);
    }
}
