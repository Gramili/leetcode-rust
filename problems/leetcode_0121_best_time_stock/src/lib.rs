//! LeetCode 121: Best Time to Buy and Sell Stock.
//! https://leetcode.com/problems/best-time-to-buy-and-sell-stock/
//!
//! Data je cena akcije za svaki dan. Kupi se jednog dana, a proda nekog
//! kasnijeg. Vrati najveću moguću zaradu, ili 0 ako zarade nema.

pub mod brute_force;
pub mod divide_conquer;
pub mod kadane;
pub mod min_price;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::max_profit),
    ("divide_conquer", divide_conquer::max_profit),
    ("kadane", kadane::max_profit),
    ("min_price", min_price::max_profit),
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
        check(&[7, 1, 5, 3, 6, 4], 5);
        check(&[7, 6, 4, 3, 1], 0);
    }

    #[test]
    fn one_or_two_days() {
        check(&[5], 0);
        check(&[0], 0);
        check(&[1, 2], 1);
        check(&[2, 1], 0);
    }

    #[test]
    fn lowest_after_highest() {
        // Najniža cena je posle najviše, pa taj par ne važi.
        check(&[3, 8, 2, 4, 1], 5);
        check(&[9, 2, 5, 1, 3], 3);
    }

    #[test]
    fn equal_prices() {
        check(&[4, 4, 4, 4], 0);
    }

    #[test]
    fn largest_inputs() {
        let rising: Vec<i32> = (0..100_000).map(|i| i / 10).collect();
        let falling: Vec<i32> = rising.iter().rev().copied().collect();
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(rising.clone()), 9_999, "{name}");
                assert_eq!(solve(falling.clone()), 0, "{name}");
            }
        }
        check(&[0, 10_000], 10_000);
    }

    #[test]
    fn random_against_brute_force() {
        let mut seed = 7_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..3_000 {
            let n = 1 + random(40) as usize;
            let top = [3, 20, 10_001][random(3) as usize] as u64;
            let prices: Vec<i32> = (0..n).map(|_| random(top)).collect();
            let expected = brute_force::max_profit(prices.clone());
            check(&prices, expected);
        }
    }
}
