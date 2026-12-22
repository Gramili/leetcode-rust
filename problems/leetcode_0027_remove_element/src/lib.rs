//! LeetCode 27: Remove Element.
//! https://leetcode.com/problems/remove-element/
//!
//! Iz niza `nums` ukloni svako pojavljivanje broja `val`, u istom nizu.
//! Brojevi koji ostaju treba da budu na prvih `k` mesta, bilo kojim redom,
//! a funkcija vraća `k`. Šta stoji iza njih nije bitno.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod filtered_copy;
pub mod read_write;
pub mod shift_left;
pub mod swap_with_last;

pub type Solver = fn(&mut Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("shift_left", shift_left::remove_element),
    ("filtered_copy", filtered_copy::remove_element),
    ("swap_with_last", swap_with_last::remove_element),
    ("read_write", read_write::remove_element),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Kao na LeetCode-u: proverava se `k` i prvih `k` mesta, posle
    /// sortiranja, jer redosled nije propisan.
    fn check(nums: &[i32], val: i32, expected: &[i32]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut copy = nums.to_vec();
            let k = solve(&mut copy, val) as usize;
            assert_eq!(k, expected.len(), "{name}: k za {nums:?}, {val}");
            copy.truncate(k);
            copy.sort_unstable();
            assert_eq!(copy, expected, "{name}: {nums:?}, {val}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 2, 3], 3, &[2, 2]);
        check(&[0, 1, 2, 2, 3, 0, 4, 2], 2, &[0, 1, 4, 0, 3]);
    }

    #[test]
    fn empty_input() {
        check(&[], 0, &[]);
    }

    #[test]
    fn nothing_or_everything_goes() {
        check(&[1, 2, 3], 9, &[1, 2, 3]);
        check(&[4; 8], 4, &[]);
        check(&[4], 4, &[]);
        check(&[4], 5, &[4]);
    }

    /// Broj koji stigne sa kraja i sam može da bude `val`.
    #[test]
    fn last_one_also_goes() {
        check(&[7, 1, 7], 7, &[1]);
        check(&[1, 7, 7, 7], 7, &[1]);
        check(&[7, 7, 1], 7, &[1]);
    }

    #[test]
    fn random_against_retain() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % n) as i32
        };
        for _ in 0..3_000 {
            let kinds = 1 + next(8) as u64;
            let nums: Vec<i32> = (0..next(101)).map(|_| next(kinds)).collect();
            let val = next(kinds + 1);
            // Metoda iz biblioteke kao nezavisna provera.
            let mut expected = nums.clone();
            expected.retain(|&x| x != val);
            check(&nums, val, &expected);
        }
    }
}
