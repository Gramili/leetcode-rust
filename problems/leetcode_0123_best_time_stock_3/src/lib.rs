//! LeetCode 123: Best Time to Buy and Sell Stock III.
//! https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/
//!
//! Data je cena akcije za svaki dan. Dozvoljene su najviše dve trgovine,
//! jedna posle druge. Vrati najveću ukupnu zaradu.

pub mod every_split;
pub mod k_table;
pub mod prefix_suffix;
pub mod states;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("every_split", every_split::max_profit),
    ("prefix_suffix", prefix_suffix::max_profit),
    ("k_table", k_table::max_profit),
    ("states", states::max_profit),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(prices: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(prices.to_vec()), expected, "{name}: {prices:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 3, 5, 0, 0, 3, 1, 4], 6);
        check(&[1, 2, 3, 4, 5], 4);
        check(&[7, 6, 4, 3, 1], 0);
        check(&[1], 0);
    }

    #[test]
    fn best_single_is_not_part_of_best_pair() {
        // Jedna trgovina: 1 → 9 = 8. Dve: 1 → 7 i 2 → 9 = 13.
        check(&[1, 7, 2, 9], 13);
        // Tri rasta, a uzimaju se samo dva najveća.
        check(&[1, 4, 2, 8, 3, 5], 9);
    }

    #[test]
    fn two_days() {
        check(&[1, 2], 1);
        check(&[2, 1], 0);
    }

    #[test]
    fn largest_inputs() {
        let saw: Vec<i32> = (0..100_000).map(|i| (i % 2) * 10_000).collect();
        let falling: Vec<i32> = (0..100_000).map(|i| 10_000 - i / 10).collect();
        for (name, solve) in SOLUTIONS {
            if name != "every_split" {
                assert_eq!(solve(saw.clone()), 20_000, "{name}");
                assert_eq!(solve(falling.clone()), 0, "{name}");
            }
        }
    }

    /// Sve dve nepreklopljene trgovine, bez ikakve pametne ideje.
    fn all_pairs(prices: &[i32]) -> i32 {
        let n = prices.len();
        let mut best = 0;
        for a in 0..n {
            for b in a..n {
                let first = prices[b] - prices[a];
                best = best.max(first);
                for c in b..n {
                    for d in c..n {
                        best = best.max(first + prices[d] - prices[c]);
                    }
                }
            }
        }
        best
    }

    #[test]
    fn random_against_all_pairs() {
        let mut seed = 17_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..3_000 {
            let n = 1 + random(14) as usize;
            let top = [3, 20, 10_001][random(3) as usize] as u64;
            let prices: Vec<i32> = (0..n).map(|_| random(top)).collect();
            check(&prices, all_pairs(&prices));
        }
    }
}
