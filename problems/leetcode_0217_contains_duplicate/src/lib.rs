//! LeetCode 217: Contains Duplicate.
//! https://leetcode.com/problems/contains-duplicate/
//!
//! Da li se neka vrednost u nizu javlja bar dva puta?
//! Dužina je od 1 do 10⁵, vrednosti od −10⁹ do 10⁹.

pub mod fast_set;
pub mod hash_set;
pub mod pairs;
pub mod radix_sort;
pub mod sort;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("pairs", pairs::contains_duplicate),
    ("sort", sort::contains_duplicate),
    ("radix_sort", radix_sort::contains_duplicate),
    ("hash_set", hash_set::contains_duplicate),
    ("fast_set", fast_set::contains_duplicate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 1], true);
        check(&[1, 2, 3, 4], false);
        check(&[1, 1, 1, 3, 3, 4, 3, 2, 4, 2], true);
    }

    #[test]
    fn edges() {
        check(&[7], false);
        check(&[7, 7], true);
        // Isti par na suprotnim krajevima.
        check(&[5, 1, 2, 3, 4, 5], true);
        // Suprotan znak nije ista vrednost.
        check(&[3, -3, 0], false);
        check(&[-3, 3, -3], true);
        check(&[1_000_000_000, -1_000_000_000], false);
        check(&[i32::MIN, i32::MAX, i32::MIN], true);
    }

    /// Razlika samo u jednom bajtu, na svakom mestu posebno.
    #[test]
    fn every_byte_matters() {
        for shift in [0, 8, 16, 24] {
            check(&[0, 1 << shift, 3 << shift, 2 << shift], false);
            check(&[0, 1 << shift, 2 << shift, 1 << shift], true);
        }
    }

    #[test]
    fn longest_input() {
        // Svi različiti, u razmacima koji slabom hešu najviše smetaju.
        for step in [1, 1 << 14] {
            let mut nums: Vec<i32> = (-50_000..50_000).map(|x: i32| x * step).collect();
            // Svi parovi bi ovde tražili 5 milijardi poređenja.
            let fast = SOLUTIONS.iter().filter(|s| s.0 != "pairs");
            for (name, solve) in fast.clone() {
                assert!(!solve(nums.clone()), "{name}, korak {step}");
            }
            nums[99_999] = nums[0];
            for (name, solve) in fast {
                assert!(solve(nums.clone()), "{name}, korak {step}");
            }
        }
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..5_000 {
            let n = 1 + next(12);
            let span = 1 + next(80);
            let nums: Vec<i32> = (0..n)
                .map(|_| next(span) as i32 - span as i32 / 2)
                .collect();
            let expected = (0..n).any(|i| (i + 1..n).any(|j| nums[i] == nums[j]));
            check(&nums, expected);
        }
    }
}
