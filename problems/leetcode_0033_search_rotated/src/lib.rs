//! LeetCode 33: Search in Rotated Sorted Array.
//! https://leetcode.com/problems/search-in-rotated-sorted-array/
//!
//! Rastući niz različitih brojeva je možda zarotiran: deo sa početka je
//! prebačen na kraj. Vrati indeks broja `target`, ili -1 ako ga nema.
//! Zadatak traži O(log n).

pub mod find_pivot;
pub mod linear_scan;
pub mod rotated_order;
pub mod sorted_half;

pub type Solver = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::search),
    ("find_pivot", find_pivot::search),
    ("sorted_half", sorted_half::search),
    ("rotated_order", rotated_order::search),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, traži se {target}");
        }
    }

    /// Za zadat niz proveri svaki broj koji postoji i sve oko njih.
    fn check_all_targets(nums: &[i32]) {
        for (i, &x) in nums.iter().enumerate() {
            check(nums, x, i as i32);
            for near in [x.saturating_sub(1), x.saturating_add(1)] {
                if !nums.contains(&near) {
                    check(nums, near, -1);
                }
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 5, 6, 7, 0, 1, 2], 0, 4);
        check(&[4, 5, 6, 7, 0, 1, 2], 3, -1);
        check(&[1], 0, -1);
    }

    #[test]
    fn two_numbers() {
        check_all_targets(&[1, 3]);
        check_all_targets(&[3, 1]);
    }

    /// Svaka dužina i svaka rotacija, uključujući i nezarotiran niz.
    #[test]
    fn every_rotation() {
        for n in 1..=33_usize {
            for shift in 0..n {
                let mut nums: Vec<i32> = (0..n as i32).map(|x| 3 * x - 40).collect();
                nums.rotate_left(shift);
                check_all_targets(&nums);
            }
        }
    }

    /// Zadatak ide samo do 10.000, ali rešenja rade i na ivicama tipa.
    #[test]
    fn extreme_values() {
        check_all_targets(&[5, i32::MAX, i32::MIN, -7, 0]);
        check_all_targets(&[i32::MIN, -1, 0, i32::MAX]);
        check_all_targets(&[i32::MAX, i32::MIN]);
    }

    #[test]
    fn random_against_position() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..5_000 {
            let mut nums: Vec<i32> = (0..1 + next(60)).map(|_| next(200) as i32 - 100).collect();
            nums.sort_unstable();
            nums.dedup();
            let shift = next(nums.len() as u64) as usize;
            nums.rotate_left(shift);
            let target = next(210) as i32 - 105;
            let expected = nums.iter().position(|&x| x == target);
            check(&nums, target, expected.map_or(-1, |i| i as i32));
        }
    }
}
