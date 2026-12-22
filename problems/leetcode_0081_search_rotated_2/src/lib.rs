//! LeetCode 81: Search in Rotated Sorted Array II.
//! https://leetcode.com/problems/search-in-rotated-sorted-array-ii/
//!
//! Neopadajući niz je možda zarotiran, a brojevi u njemu smeju da se
//! ponavljaju. Vrati da li `target` postoji.

pub mod both_halves;
pub mod linear_scan;
pub mod sorted_half;
pub mod trimmed_tail;

pub type Solver = fn(Vec<i32>, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::search),
    ("sorted_half", sorted_half::search),
    ("both_halves", both_halves::search),
    ("trimmed_tail", trimmed_tail::search),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32) {
        // Nezavisna provera: prebroj pojavljivanja.
        let expected = nums.iter().filter(|&&x| x == target).count() > 0;
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, traži se {target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 5, 6, 0, 0, 1, 2], 0);
        check(&[2, 5, 6, 0, 0, 1, 2], 3);
    }

    #[test]
    fn same_ends() {
        check(&[1, 0, 1, 1, 1], 0);
        check(&[1, 1, 1, 0, 1], 0);
        check(&[1, 1, 1, 2, 1], 2);
        check(&[1, 2, 1, 1, 1], 2);
        check(&[3, 1], 1);
        check(&[1], 0);
        check(&[1], 1);
    }

    /// Svi neopadajući nizovi do dužine 7 sa brojevima 0, 2, 4, u svakoj
    /// rotaciji, i svaki traženi broj od -1 do 5.
    #[test]
    fn every_small_array() {
        for n in 1..=7_usize {
            for zeros in 0..=n {
                for twos in 0..=n - zeros {
                    let fours = n - zeros - twos;
                    let sorted = [vec![0; zeros], vec![2; twos], vec![4; fours]].concat();
                    for shift in 0..n {
                        let mut nums = sorted.clone();
                        nums.rotate_left(shift);
                        for target in -1..=5 {
                            check(&nums, target);
                        }
                    }
                }
            }
        }
    }

    /// Isti broj svuda osim na jednom mestu, u najvećoj dozvoljenoj dužini.
    #[test]
    fn one_different_in_the_largest() {
        for at in [0, 1, 2_499, 2_500, 4_998, 4_999] {
            for other in [-10_000, 10_000] {
                let mut nums = vec![7; 5_000];
                nums[at] = other;
                for target in [7, other, 0, 8] {
                    check(&nums, target);
                }
            }
        }
        check(&[7; 5_000], 7);
        check(&[7; 5_000], 6);
    }

    #[test]
    fn random_against_counting() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..20_000 {
            let range = 1 + next(40);
            let mut nums: Vec<i32> = (0..1 + next(60)).map(|_| next(range) as i32).collect();
            nums.sort_unstable();
            let shift = next(nums.len() as u64) as usize;
            nums.rotate_left(shift);
            check(&nums, next(range + 2) as i32 - 1);
        }
    }
}
