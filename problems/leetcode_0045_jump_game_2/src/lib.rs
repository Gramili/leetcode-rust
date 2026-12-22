//! LeetCode 45: Jump Game II.
//! https://leetcode.com/problems/jump-game-ii/
//!
//! Broj na svakom mestu je najduži dozvoljen skok udesno sa njega. Vrati
//! najmanji broj skokova od prvog do poslednjeg mesta. Ulaz je takav da se
//! do poslednjeg uvek može stići.

pub mod backwards;
pub mod brute_force;
pub mod jump_table;
pub mod layers;
pub mod queue;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::jump),
    ("jump_table", jump_table::jump),
    ("backwards", backwards::jump),
    ("queue", queue::jump),
    ("layers", layers::jump),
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
        check(&[2, 3, 1, 1, 4], 2);
        check(&[2, 3, 0, 1, 4], 2);
    }

    #[test]
    fn already_there() {
        check(&[0], 0);
        check(&[7], 0);
    }

    #[test]
    fn one_jump() {
        check(&[1, 0], 1);
        check(&[4, 1, 1, 1, 0], 1);
        check(&[1_000, 1, 1], 1);
    }

    #[test]
    fn longest_jump_is_a_trap() {
        // Najdalji prvi skok vodi na nulu; kraći prvi skok je bolji.
        check(&[3, 4, 1, 0, 1, 0], 2);
        check(&[2, 1, 3, 0, 0, 1], 2);
    }

    #[test]
    fn step_by_step() {
        check(&[1; 20], 19);
        check(&[2; 20], 10);
    }

    /// Svaki dostižan niz do 6 mesta sa skokovima do 4.
    #[test]
    fn every_short_array() {
        for len in 1..=6_u32 {
            for code in 0..5_i32.pow(len) {
                let nums: Vec<i32> = (0..len).map(|i| code / 5_i32.pow(i) % 5).collect();
                // Skup mesta kao bitovi: u svakom krugu se doda jedan skok.
                let (mut places, mut jumps) = (1_u32, 0);
                while places >> (len - 1) & 1 == 0 && jumps <= len as i32 {
                    let now = places;
                    for (i, &jump) in nums.iter().enumerate() {
                        if now >> i & 1 == 1 {
                            places |= ((1 << (jump + 1)) - 1) << i;
                        }
                    }
                    jumps += 1;
                }
                if places >> (len - 1) & 1 == 1 {
                    check(&nums, jumps);
                }
            }
        }
    }
}
