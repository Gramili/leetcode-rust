//! LeetCode 89: Gray Code.
//! https://leetcode.com/problems/gray-code/
//!
//! Poređaj sve n-bitne brojeve tako da niz počinje nulom, a svaka dva
//! susedna, kao i poslednji i prvi, razlikuju se u tačno jednom bitu.

pub mod flip_one_bit;
pub mod formula;
pub mod greedy_visited;
pub mod mirror;

pub type Solver = fn(i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("greedy_visited", greedy_visited::gray_code),
    ("mirror", mirror::gray_code),
    ("flip_one_bit", flip_one_bit::gray_code),
    ("formula", formula::gray_code),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Proverava pravila iz zadatka, a ne određen redosled: ispravnih ima
    /// više.
    fn assert_gray(name: &str, n: i32, codes: &[i32]) {
        assert_eq!(codes.len(), 1 << n, "{name}: dužina za n = {n}");
        assert_eq!(codes[0], 0, "{name}: početak za n = {n}");
        let mut seen = vec![false; 1 << n];
        for (i, &code) in codes.iter().enumerate() {
            let place = &mut seen[code as usize];
            assert!(!*place, "{name}: {code} dvaput za n = {n}");
            *place = true;
            let next = codes[(i + 1) % codes.len()];
            let changed = (code ^ next).count_ones();
            assert_eq!(changed, 1, "{name}: {code} pa {next} za n = {n}");
        }
    }

    #[test]
    fn rules_hold_for_every_allowed_n() {
        for n in 1..=16 {
            for (name, solve) in SOLUTIONS {
                assert_gray(name, n, &solve(n));
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(2), [0, 1, 3, 2], "{name}");
            assert_eq!(solve(1), [0, 1], "{name}");
        }
    }

    /// Sva četiri puta vode do istog niza, iako zadatak to ne traži.
    #[test]
    fn all_give_the_same_order() {
        for n in 1..=16 {
            let expected = formula::gray_code(n);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), expected, "{name}: n = {n}");
            }
        }
    }
}
