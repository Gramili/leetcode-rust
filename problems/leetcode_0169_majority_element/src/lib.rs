//! LeetCode 169: Majority Element.
//! https://leetcode.com/problems/majority-element/
//!
//! Vrati element koji se u nizu javlja više od n/2 puta. Zadatak
//! garantuje da takav postoji.

pub mod bit_vote;
pub mod boyer_moore;
pub mod brute_force;
pub mod hash_count;
pub mod sort_middle;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::majority_element),
    ("hash_count", hash_count::majority_element),
    ("sort_middle", sort_middle::majority_element),
    ("bit_vote", bit_vote::majority_element),
    ("boyer_moore", boyer_moore::majority_element),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        // Nezavisna provera samog primera: odgovor zaista ima većinu.
        let count = nums.iter().filter(|&&x| x == expected).count();
        assert!(count > nums.len() / 2, "loš primer {nums:?}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 3], 3);
        check(&[2, 2, 1, 1, 1, 2, 2], 2);
    }

    #[test]
    fn small_arrays() {
        check(&[7], 7);
        check(&[5, 5], 5);
        check(&[1, 2, 1], 1);
        check(&[2, 1, 1], 1);
    }

    /// Kandidat se menja više puta, a pobeđuje tek na kraju.
    #[test]
    fn majority_comes_late() {
        check(&[1, 2, 3, 4, 5, 9, 9, 9, 9, 9, 9], 9);
        check(&[1, 1, 2, 2, 3, 3, 3, 3, 3], 3);
    }

    #[test]
    fn negatives_and_limits() {
        check(&[-1, -1, 4], -1);
        check(&[-1_000_000_000, 7, -1_000_000_000], -1_000_000_000);
        check(
            &[1_000_000_000, -1_000_000_000, 1_000_000_000],
            1_000_000_000,
        );
        check(&[i32::MIN, i32::MAX, i32::MIN], i32::MIN);
        check(&[0, -1, 0, -1, 0], 0);
    }

    #[test]
    fn largest_input() {
        let n = 50_000;
        let mut nums: Vec<i32> = (0..n as i32).map(|k| k * 7_919 % 1_000_003).collect();
        for k in (0..n).step_by(2) {
            nums[k] = -42;
        }
        nums[1] = -42; // n/2 + 1 primeraka
        check(&nums, -42);
    }

    /// Svaki niz do 7 mesta sa vrednostima 0, 1, 2 koji ima većinu.
    #[test]
    fn every_short_array() {
        for len in 1..=7_u32 {
            for code in 0..3_u32.pow(len) {
                let nums: Vec<i32> = (0..len).map(|k| (code / 3_u32.pow(k) % 3) as i32).collect();
                for v in 0..3 {
                    if nums.iter().filter(|&&x| x == v).count() > nums.len() / 2 {
                        check(&nums, v);
                    }
                }
            }
        }
    }

    /// Slučajni nizovi sa tačno n/2 + 1 primeraka većine.
    #[test]
    fn random_arrays() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        };
        for _ in 0..2_000 {
            let n = 1 + (next() % 60) as usize;
            let major = next() as i32;
            let mut nums: Vec<i32> = (0..n).map(|_| (next() % 5) as i32).collect();
            for x in nums.iter_mut().take(n / 2 + 1) {
                *x = major;
            }
            for i in (1..n).rev() {
                nums.swap(i, (next() % (i as u64 + 1)) as usize);
            }
            check(&nums, major);
        }
    }
}
