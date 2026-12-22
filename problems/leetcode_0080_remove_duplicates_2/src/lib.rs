//! LeetCode 80: Remove Duplicates from Sorted Array II.
//! https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/
//!
//! Dat je rastuće sortiran niz `nums`. U istom nizu ostavi svaku vrednost
//! najviše dvaput, u istom redosledu, na prvih `k` mesta, i vrati `k`.
//! Šta stoji iza prvih `k` mesta nije bitno.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod count_map;
pub mod jump_groups;
pub mod shift_left;
pub mod two_back;

pub type Solver = fn(&mut Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("shift_left", shift_left::remove_duplicates),
    ("count_map", count_map::remove_duplicates),
    ("jump_groups", jump_groups::remove_duplicates),
    ("two_back", two_back::remove_duplicates),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Kao na LeetCode-u: proverava se i `k` i prvih `k` mesta, a ostatak ne.
    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let mut copy = nums.to_vec();
            let k = solve(&mut copy) as usize;
            assert_eq!(k, expected.len(), "{name}: k za {nums:?}");
            assert_eq!(&copy[..k], expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 1, 2, 2, 3], &[1, 1, 2, 2, 3]);
        check(&[0, 0, 1, 1, 1, 1, 2, 3, 3], &[0, 0, 1, 1, 2, 3, 3]);
    }

    #[test]
    fn one_two_and_three_numbers() {
        check(&[7], &[7]);
        check(&[7, 7], &[7, 7]);
        check(&[7, 8], &[7, 8]);
        check(&[7, 7, 7], &[7, 7]);
        check(&[7, 7, 8], &[7, 7, 8]);
    }

    #[test]
    fn all_equal_and_all_distinct() {
        check(&[5; 9], &[5, 5]);
        check(&[-3, -1, 0, 2, 8], &[-3, -1, 0, 2, 8]);
    }

    /// Tri grupe svih kombinacija dužina, i na početku, i u sredini, i na
    /// kraju niza.
    #[test]
    fn every_group_length() {
        for a in 1..20 {
            for b in 1..20 {
                for c in 1..6 {
                    let nums = [vec![-9; a], vec![0; b], vec![9; c]].concat();
                    let expected =
                        [vec![-9; a.min(2)], vec![0; b.min(2)], vec![9; c.min(2)]].concat();
                    check(&nums, &expected);
                }
            }
        }
    }

    #[test]
    fn random_and_largest() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for round in 0..2_000 {
            let limit = if round < 2 { 10_000 } else { 1 + next(60) };
            let n = if round < 2 { 30_000 } else { 1 + next(60) };
            let mut nums: Vec<i32> = (0..n)
                .map(|_| next(2 * limit + 1) as i32 - limit as i32)
                .collect();
            nums.sort_unstable();
            // Nezavisna provera: iz svake grupe jednakih uzmi do dva.
            let expected: Vec<i32> = nums
                .chunk_by(|a, b| a == b)
                .flat_map(|group| &group[..group.len().min(2)])
                .copied()
                .collect();
            check(&nums, &expected);
        }
    }
}
