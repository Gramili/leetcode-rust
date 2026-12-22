//! LeetCode 122: Best Time to Buy and Sell Stock II.
//! https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/
//!
//! Data je cena akcije za svaki dan. Trgovina sme da bude koliko god, ali
//! se u ruci drži najviše jedna akcija. Vrati najveću ukupnu zaradu.

pub mod brute_force;
pub mod rises;
pub mod states;
pub mod valleys_peaks;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::max_profit),
    ("valleys_peaks", valleys_peaks::max_profit),
    ("states", states::max_profit),
    ("rises", rises::max_profit),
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
        check(&[7, 1, 5, 3, 6, 4], 7);
        check(&[1, 2, 3, 4, 5], 4);
        check(&[7, 6, 4, 3, 1], 0);
    }

    #[test]
    fn one_or_two_days() {
        check(&[5], 0);
        check(&[1, 2], 1);
        check(&[2, 1], 0);
    }

    #[test]
    fn flat_parts() {
        // Ravni delovi ne smeju da prekinu rast ni da zaustave petlju.
        check(&[1, 1, 2, 2, 3, 3], 2);
        check(&[3, 3, 3], 0);
        check(&[2, 2, 1, 1, 5, 5, 4, 6], 6);
    }

    #[test]
    fn zigzag() {
        check(&[1, 5, 1, 5, 1, 5], 12);
    }

    #[test]
    fn largest_inputs() {
        let saw: Vec<i32> = (0..30_000).map(|i| (i % 2) * 10_000).collect();
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(saw.clone()), 15_000 * 10_000, "{name}");
            }
        }
    }

    #[test]
    fn random_against_brute_force() {
        let mut seed = 13_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..3_000 {
            let n = 1 + random(14) as usize;
            let top = [3, 20, 10_001][random(3) as usize] as u64;
            let prices: Vec<i32> = (0..n).map(|_| random(top)).collect();
            let expected = brute_force::max_profit(prices.clone());
            check(&prices, expected);
        }
    }
}
