//! LeetCode 41: First Missing Positive.
//! https://leetcode.com/problems/first-missing-positive/
//!
//! Dat je nesortiran niz celih brojeva. Vrati najmanji pozitivan ceo broj
//! koji se u njemu ne nalazi. Traži se vreme O(n) i stalna dodatna memorija.

pub mod brute_force;
pub mod own_place;
pub mod seen_table;
pub mod sign_marks;
pub mod sorting;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::first_missing_positive),
    ("sorting", sorting::first_missing_positive),
    ("seen_table", seen_table::first_missing_positive),
    ("own_place", own_place::first_missing_positive),
    ("sign_marks", sign_marks::first_missing_positive),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 0], 3);
        check(&[3, 4, -1, 1], 2);
        check(&[7, 8, 9, 11, 12], 1);
    }

    #[test]
    fn short_arrays() {
        check(&[1], 2);
        check(&[2], 1);
        check(&[0], 1);
        check(&[-1], 1);
    }

    #[test]
    fn nothing_missing_inside() {
        check(&[3, 1, 2], 4);
        check(&[4, 3, 2, 1], 5);
    }

    #[test]
    fn repeated_numbers() {
        check(&[1, 1], 2);
        check(&[2, 2], 1);
        check(&[1, 1, 2, 2, 3, 3], 4);
    }

    /// Granice tipa: ni minus ni sabiranje ne smeju da pređu opseg.
    #[test]
    fn extreme_values() {
        check(&[i32::MIN, i32::MAX, 1], 2);
        check(&[i32::MIN, i32::MIN], 1);
        check(&[i32::MAX, 2, 1, i32::MAX], 3);
    }

    #[test]
    fn long_inputs() {
        check(&(1..=5_000).rev().collect::<Vec<_>>(), 5_001);
        check(&(2..=5_000).collect::<Vec<_>>(), 1);
    }

    /// Svaki niz do 5 brojeva sa vrednostima od -1 do 6.
    #[test]
    fn every_short_array() {
        for len in 1..=5_u32 {
            for code in 0..8_i32.pow(len) {
                let nums: Vec<i32> = (0..len).map(|i| code / 8_i32.pow(i) % 8 - 1).collect();
                let expected = (1..).find(|v| !nums.contains(v)).unwrap();
                check(&nums, expected);
            }
        }
    }
}
