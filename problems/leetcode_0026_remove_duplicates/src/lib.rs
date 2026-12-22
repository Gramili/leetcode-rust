//! LeetCode 26: Remove Duplicates from Sorted Array.
//! https://leetcode.com/problems/remove-duplicates-from-sorted-array/
//!
//! Dat je rastuće sortiran niz `nums`. U istom nizu ostavi svaku vrednost
//! samo jednom, u istom redosledu, na prvih `k` mesta, i vrati `k`.
//! Šta stoji iza prvih `k` mesta nije bitno.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod jump_search;
pub mod ordered_set;
pub mod read_write;
pub mod shift_left;

pub type Solver = fn(&mut Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("shift_left", shift_left::remove_duplicates),
    ("ordered_set", ordered_set::remove_duplicates),
    ("jump_search", jump_search::remove_duplicates),
    ("read_write", read_write::remove_duplicates),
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
        check(&[1, 1, 2], &[1, 2]);
        check(&[0, 0, 1, 1, 1, 2, 2, 3, 3, 4], &[0, 1, 2, 3, 4]);
    }

    #[test]
    fn single_number() {
        check(&[7], &[7]);
    }

    #[test]
    fn all_equal_and_all_distinct() {
        check(&[5; 9], &[5]);
        check(&[-3, -1, 0, 2, 8], &[-3, -1, 0, 2, 8]);
    }

    #[test]
    fn group_at_each_end() {
        check(&[1, 1, 1, 1, 2, 3], &[1, 2, 3]);
        check(&[1, 2, 3, 3, 3, 3], &[1, 2, 3]);
    }

    /// Skokovi 1, 2, 4... moraju da nađu granicu za svaku dužinu grupe.
    #[test]
    fn every_group_length() {
        for a in 1..40 {
            for b in 1..40 {
                let nums = [vec![-100; a], vec![100; b]].concat();
                check(&nums, &[-100, 100]);
            }
        }
    }

    #[test]
    fn random_against_dedup() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..3_000 {
            let limit = 1 + next(100);
            let mut nums: Vec<i32> = (0..1 + next(60))
                .map(|_| next(2 * limit + 1) as i32 - limit as i32)
                .collect();
            nums.sort_unstable();
            // Metoda iz biblioteke kao nezavisna provera.
            let mut expected = nums.clone();
            expected.dedup();
            check(&nums, &expected);
        }
    }
}
