//! LeetCode 413: Arithmetic Slices.
//! https://leetcode.com/problems/arithmetic-slices/
//!
//! Prebroj neprekidne delove niza od bar tri broja u kojima je razlika
//! susednih brojeva svuda ista. Niz ima od 1 do 5.000 brojeva, svaki od
//! -1.000 do 1.000. Rešenja rade i za ceo raspon tipa i32.

pub mod brute_force;
pub mod ending_here;
pub mod run_lengths;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::number_of_arithmetic_slices),
    ("run_lengths", run_lengths::number_of_arithmetic_slices),
    ("ending_here", ending_here::number_of_arithmetic_slices),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor doslovno po definiciji: svaki deo se proveri ceo, u i128.
    fn expected(nums: &[i32]) -> i32 {
        let mut total = 0;
        for start in 0..nums.len() {
            for end in start + 3..=nums.len() {
                let steps: Vec<i128> = nums[start..end]
                    .windows(2)
                    .map(|p| i128::from(p[1]) - i128::from(p[0]))
                    .collect();
                total += i32::from(steps.iter().all(|s| *s == steps[0]));
            }
        }
        total
    }

    fn check(nums: &[i32], answer: i32) {
        assert_eq!(expected(nums), answer, "uzor: {nums:?}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), answer, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4], 3);
        check(&[1], 0);
    }

    #[test]
    fn fewer_than_three() {
        check(&[], 0);
        check(&[5, 5], 0);
        check(&[1, 9], 0);
    }

    #[test]
    fn borders_between_runs() {
        check(&[7, 7, 7], 1);
        check(&[1, 2, 4], 0);
        // broj 3 je kraj jedne deonice i početak druge
        check(&[1, 2, 3, 5, 7], 2);
        check(&[1, 3, 5, 7, 8, 9, 9, 9, 9], 7);
        check(&[9, 6, 3, 0, -3, 5], 6);
    }

    /// Razlike su 1 i -(2^32 - 1); u 32 bita su to isti bitovi.
    #[test]
    fn difference_does_not_fit() {
        let nums = [i32::MAX - 1, i32::MAX, i32::MIN];
        assert_eq!(nums[1].wrapping_sub(nums[0]), nums[2].wrapping_sub(nums[1]));
        check(&nums, 0);
        check(&[i32::MIN, i32::MAX, i32::MIN, i32::MAX], 0);
        check(&[i32::MIN, 0, i32::MAX], 0);
        check(&[i32::MIN, -1, i32::MAX - 1], 1);
        check(&[-i32::MAX, 0, i32::MAX], 1);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..20_000 {
            let (n, top) = (below(15) as usize, 1 + below(4));
            // korak se retko menja, pa ima i dugih i kratkih deonica
            let mut step = 0;
            let mut last = 0;
            let nums: Vec<i32> = (0..n)
                .map(|_| {
                    if below(3) == 0 {
                        step = below(2 * top + 1) as i32 - top as i32;
                    }
                    last += step;
                    last
                })
                .collect();
            check(&nums, expected(&nums));
        }
    }

    /// Najviše delova: 5.000 brojeva sa istim korakom.
    #[test]
    fn longest() {
        for nums in [vec![-1_000; 5_000], (0..5_000).collect()] {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(nums.clone()), 4_999 * 4_998 / 2, "{name}");
            }
        }
    }
}
