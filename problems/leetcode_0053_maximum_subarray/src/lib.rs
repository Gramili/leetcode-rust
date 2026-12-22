//! LeetCode 53: Maximum Subarray.
//! https://leetcode.com/problems/maximum-subarray/
//!
//! U nizu celih brojeva nađi neprekidan deo sa najvećim zbirom i vrati taj
//! zbir. Deo mora da ima bar jedan broj.

pub mod brute_force;
pub mod divide;
pub mod kadane;
pub mod lowest_prefix;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::max_sub_array),
    ("divide", divide::max_sub_array),
    ("kadane", kadane::max_sub_array),
    ("lowest_prefix", lowest_prefix::max_sub_array),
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
        check(&[-2, 1, -3, 4, -1, 2, 1, -5, 4], 6);
        check(&[1], 1);
        check(&[5, 4, -1, 7, 8], 23);
    }

    #[test]
    fn all_negative() {
        // Prazan deo nije dozvoljen, pa odgovor nije nula.
        check(&[-3], -3);
        check(&[-8, -3, -6, -2, -5, -4], -2);
    }

    #[test]
    fn zeros() {
        check(&[0, 0, 0], 0);
        check(&[-1, 0, -2], 0);
    }

    #[test]
    fn largest_sums() {
        check(&[10_000; 3_000], 30_000_000);
        check(&[-10_000; 3_000], -10_000);
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(vec![10_000; 100_000]), 1_000_000_000, "{name}");
            }
        }
    }

    /// Svaki niz do 6 brojeva sa vrednostima od -2 do 2.
    #[test]
    fn every_short_array() {
        for len in 1..=6_u32 {
            for code in 0..5_i32.pow(len) {
                let nums: Vec<i32> = (0..len).map(|i| code / 5_i32.pow(i) % 5 - 2).collect();
                let sums = (1..=nums.len()).flat_map(|k| nums.windows(k));
                let best = sums.map(|part| part.iter().sum()).max().unwrap();
                check(&nums, best);
            }
        }
    }
}
