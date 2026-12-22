//! LeetCode 128: Longest Consecutive Sequence.
//! https://leetcode.com/problems/longest-consecutive-sequence/
//!
//! Dat je niz celih brojeva, neuređen. Vrati dužinu najdužeg niza
//! uzastopnih vrednosti (x, x + 1, x + 2...) koje se sve javljaju u ulazu,
//! bilo gde. Zadatak traži vreme O(n).

pub mod radix_sort;
pub mod run_ends;
pub mod set_starts;
pub mod sort_scan;
pub mod union_find;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("sort_scan", sort_scan::longest_consecutive),
    ("radix_sort", radix_sort::longest_consecutive),
    ("set_starts", set_starts::longest_consecutive),
    ("run_ends", run_ends::longest_consecutive),
    ("union_find", union_find::longest_consecutive),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Nezavisan odgovor: uređen skup bez ponavljanja, pa brojanje.
    fn slow(nums: &[i32]) -> i32 {
        let set: BTreeSet<i64> = nums.iter().map(|&x| i64::from(x)).collect();
        let (mut best, mut run, mut prev) = (0, 0, i64::MIN);
        for x in set {
            run = if x == prev + 1 { run + 1 } else { 1 };
            best = best.max(run);
            prev = x;
        }
        best
    }

    #[test]
    fn leetcode_examples() {
        check(&[100, 4, 200, 1, 3, 2], 4);
        check(&[0, 3, 7, 2, 5, 8, 4, 6, 0, 1], 9);
        check(&[1, 0, 1, 2], 3);
    }

    #[test]
    fn empty_single_and_duplicates() {
        check(&[], 0);
        check(&[7], 1);
        check(&[5, 5, 5, 5], 1);
        check(&[2, 1, 2, 1, 3, 3, 2], 3);
    }

    #[test]
    fn negatives_and_limits() {
        check(&[-1, 0, 1, -3, -2], 5);
        check(&[-1_000_000_000, 1_000_000_000], 1);
        check(
            &[-1_000_000_000, 999_999_999, -999_999_999, 1_000_000_000],
            2,
        );
        check(&[-1, 0, 1, 2, 3, 1_000_000_000, -1_000_000_000], 5);
    }

    /// Ceo ulaz je jedan niz, ispremetan, sa mnogo ponovljenih početaka.
    #[test]
    fn one_long_run_with_repeated_start() {
        let mut nums: Vec<i32> = (0..100_000).map(|k| (k * 7_919) % 100_000).collect();
        nums.extend(std::iter::repeat_n(0, 50_000));
        check(&nums, 100_000);
    }

    #[test]
    fn random_against_sorted_set() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |m: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % m
        };
        for round in 0..2_000 {
            let n = next(40) as usize;
            let span = [5, 30, 200, 2_000_000_001][round % 4];
            let nums: Vec<i32> = (0..n)
                .map(|_| (next(span) as i64 - span as i64 / 2) as i32)
                .collect();
            check(&nums, slow(&nums));
        }
    }
}
