//! LeetCode 153: Find Minimum in Rotated Sorted Array.
//! https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/
//!
//! Rastući niz različitih brojeva je zarotiran za nepoznat broj mesta.
//! Vrati najmanji broj, u vremenu O(log n).

pub mod compare_last;
pub mod first_break;
pub mod halves;
pub mod linear_scan;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::find_min),
    ("halves", halves::find_min),
    ("compare_last", compare_last::find_min),
    ("first_break", first_break::find_min),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32]) {
        // Nezavisna provera: uredi kopiju i uzmi prvi.
        let mut sorted = nums.to_vec();
        sorted.sort_unstable();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), sorted[0], "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 4, 5, 1, 2]);
        check(&[4, 5, 6, 7, 0, 1, 2]);
        check(&[11, 13, 15, 17]);
    }

    #[test]
    fn short() {
        check(&[1]);
        check(&[2, 1]);
        check(&[1, 2]);
        check(&[2, 3, 1]);
        check(&[3, 1, 2]);
    }

    /// Svaka rotacija rastućeg niza dužine do 40.
    #[test]
    fn every_rotation() {
        for n in 1..=40 {
            let sorted: Vec<i32> = (0..n).map(|i| 3 * i - 50).collect();
            for shift in 0..n as usize {
                let mut nums = sorted.clone();
                nums.rotate_left(shift);
                check(&nums);
            }
        }
    }

    #[test]
    fn largest_allowed() {
        let sorted: Vec<i32> = (0..5_000).map(|i| i - 5_000).collect();
        for shift in [0, 1, 2_499, 2_500, 4_999] {
            let mut nums = sorted.clone();
            nums.rotate_left(shift);
            check(&nums);
        }
        check(&[-5_000, 5_000]);
        check(&[5_000, -5_000]);
    }
}
