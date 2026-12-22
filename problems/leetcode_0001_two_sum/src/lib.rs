//! LeetCode 1: Two Sum. https://leetcode.com/problems/two-sum/
//!
//! Dat je niz `nums` i broj `target`. Vrati indekse dva različita elementa
//! čiji je zbir `target`. Zadatak garantuje tačno jedno rešenje.

pub mod brute_force;
pub mod hash_one_pass;
pub mod hash_two_pass;
pub mod sort_two_pointers;

pub type Solver = fn(Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::two_sum),
    ("sort_two_pointers", sort_two_pointers::two_sum),
    ("hash_two_pass", hash_two_pass::two_sum),
    ("hash_one_pass", hash_one_pass::two_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec(), target);
            got.sort(); // redosled indeksa u odgovoru nije bitan
            assert_eq!(got, expected, "{name}: nums={nums:?} target={target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 7, 11, 15], 9, &[0, 1]);
        check(&[3, 2, 4], 6, &[1, 2]);
        check(&[3, 3], 6, &[0, 1]);
    }

    #[test]
    fn element_is_not_paired_with_itself() {
        check(&[3, 8, 11, 2, 7, 15], 22, &[4, 5]);
    }

    #[test]
    fn negatives_zero_and_limits() {
        check(&[-3, 4, 3, 90], 0, &[0, 2]);
        check(&[0, 4, 3, 0], 0, &[0, 3]);
        check(
            &[1, 1_000_000_000, 5, 1_000_000_000],
            2_000_000_000,
            &[1, 3],
        );
        check(
            &[1, -1_000_000_000, 5, -1_000_000_000],
            -2_000_000_000,
            &[1, 3],
        );
    }

    #[test]
    fn no_pair_returns_empty() {
        check(&[], 1, &[]);
        check(&[5], 10, &[]);
        check(&[1, 2, 3], 100, &[]);
    }

    /// Za svaki položaj rešenja u nizu, svi algoritmi moraju da ga nađu.
    #[test]
    fn every_pair_position() {
        let n = 40;
        for a in 0..n {
            for b in a + 1..n {
                let mut nums: Vec<i32> = (0..n as i32).map(|k| k * 7 % 41 + 1).collect();
                nums[a] = -500;
                nums[b] = -300;
                check(&nums, -800, &[a as i32, b as i32]);
            }
        }
    }
}
