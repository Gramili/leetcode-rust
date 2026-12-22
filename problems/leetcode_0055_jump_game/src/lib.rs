//! LeetCode 55: Jump Game.
//! https://leetcode.com/problems/jump-game/
//!
//! Broj na svakom mestu je najduži dozvoljen skok udesno sa njega. Vrati
//! da li se od prvog mesta može stići do poslednjeg.

pub mod backwards;
pub mod brute_force;
pub mod farthest;
pub mod reach_table;

pub type Solver = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::can_jump),
    ("reach_table", reach_table::can_jump),
    ("backwards", backwards::can_jump),
    ("farthest", farthest::can_jump),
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
        check(&[2, 3, 1, 1, 4], true);
        check(&[3, 2, 1, 0, 4], false);
    }

    #[test]
    fn one_place() {
        // Na cilju smo od početka, ma šta tamo pisalo.
        check(&[0], true);
        check(&[7], true);
    }

    #[test]
    fn zero_at_start() {
        check(&[0, 1], false);
        check(&[0, 5, 5], false);
    }

    #[test]
    fn zero_can_be_jumped_over() {
        check(&[2, 0, 0], true);
        check(&[2, 0, 1, 0, 1], false);
        check(&[3, 0, 0, 1, 0], true);
    }

    #[test]
    fn jump_past_the_end() {
        check(&[100_000, 0, 0, 0], true);
        check(&[1, 100_000, 0, 0], true);
    }

    #[test]
    fn long_arrays() {
        check(&[1; 2_000], true);
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                let mut nums = vec![3; 10_000];
                assert!(solve(nums.clone()), "{name}");
                nums[9_996..].fill(0);
                assert!(!solve(nums), "{name}");
            }
        }
    }

    /// Svaki niz do 6 mesta sa skokovima do 4.
    #[test]
    fn every_short_array() {
        for len in 1..=6_u32 {
            for code in 0..5_i32.pow(len) {
                let nums: Vec<i32> = (0..len).map(|i| code / 5_i32.pow(i) % 5).collect();
                // Skup dostižnih mesta kao bitovi; širi se sleva.
                let mut places = 1_u32;
                for (i, &jump) in nums.iter().enumerate() {
                    if places >> i & 1 == 1 {
                        places |= ((1 << (jump + 1)) - 1) << i;
                    }
                }
                check(&nums, places >> (len - 1) & 1 == 1);
            }
        }
    }
}
