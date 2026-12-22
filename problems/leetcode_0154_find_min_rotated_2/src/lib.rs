//! LeetCode 154: Find Minimum in Rotated Sorted Array II.
//! https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/
//!
//! Neopadajući niz je zarotiran za nepoznat broj mesta, a brojevi smeju da
//! se ponavljaju. Vrati najmanji broj.

pub mod compare_last;
pub mod halves;
pub mod linear_scan;
pub mod trimmed_tail;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::find_min),
    ("halves", halves::find_min),
    ("compare_last", compare_last::find_min),
    ("trimmed_tail", trimmed_tail::find_min),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32]) {
        // Nezavisna provera: najmanji kroz fold, bez uređenosti.
        let smallest = nums.iter().fold(i32::MAX, |m, &x| m.min(x));
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), smallest, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3, 5]);
        check(&[2, 2, 2, 0, 1]);
    }

    #[test]
    fn same_ends() {
        check(&[3, 3, 1, 3]);
        check(&[3, 1, 3, 3, 3]);
        check(&[1, 1, 1, 0, 1]);
        check(&[1, 0, 1, 1, 1]);
        check(&[10, 1, 10, 10, 10]);
        check(&[2, 2, 2]);
        check(&[1]);
        check(&[2, 1]);
    }

    /// Svi neopadajući nizovi do dužine 8 sa brojevima 0, 2, 4, u svakoj
    /// rotaciji.
    #[test]
    fn every_small_array() {
        for n in 1..=8_usize {
            for zeros in 0..=n {
                for twos in 0..=n - zeros {
                    let fours = n - zeros - twos;
                    let sorted = [vec![0; zeros], vec![2; twos], vec![4; fours]].concat();
                    for shift in 0..n {
                        let mut nums = sorted.clone();
                        nums.rotate_left(shift);
                        check(&nums);
                    }
                }
            }
        }
    }

    /// Isti broj svuda osim na jednom mestu, u najvećoj dozvoljenoj dužini.
    #[test]
    fn one_smaller_in_the_largest() {
        for at in [0, 1, 15, 16, 17, 2_499, 4_983, 4_984, 4_998, 4_999] {
            let mut nums = vec![7; 5_000];
            nums[at] = -5_000;
            check(&nums);
        }
        check(&[5_000; 5_000]);
    }

    #[test]
    fn random_against_fold() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..20_000 {
            let range = 1 + next(20);
            let mut nums: Vec<i32> = (0..1 + next(80)).map(|_| next(range) as i32).collect();
            nums.sort_unstable();
            let shift = next(nums.len() as u64) as usize;
            nums.rotate_left(shift);
            check(&nums);
        }
    }
}
