//! LeetCode 198: House Robber.
//! https://leetcode.com/problems/house-robber/
//!
//! Najveći zbir brojeva iz niza, a da nijedna dva nisu susedna.

pub mod every_plan;
pub mod halves;
pub mod memo;
pub mod two_sums;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("every_plan", every_plan::rob),
    ("memo", memo::rob),
    ("halves", halves::rob),
    ("two_sums", two_sums::rob),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Rešenje bez pamćenja je eksponencijalno, pa ne ide na duge ulice.
    const LONGEST_FOR_EVERY_PLAN: usize = 25;

    /// Uzor: svi podskupovi bez susednih, kao bitovi broja.
    fn all_subsets(nums: &[i32]) -> i32 {
        (0_u32..1 << nums.len())
            .filter(|set| set & (set << 1) == 0)
            .map(|set| {
                let taken = nums.iter().enumerate().filter(|(i, _)| set >> i & 1 == 1);
                taken.map(|(_, value)| value).sum()
            })
            .max()
            .unwrap()
    }

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            if name != "every_plan" || nums.len() <= LONGEST_FOR_EVERY_PLAN {
                assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 1], 4);
        check(&[2, 7, 9, 3, 1], 12);
    }

    #[test]
    fn small_streets() {
        check(&[], 0); // ne dolazi iz zadatka, ali nijedno ne puca
        check(&[0], 0);
        check(&[400], 400);
        check(&[5, 9], 9);
        check(&[0, 0, 0, 0], 0);
    }

    /// „Svaka druga“ i „najveća prva“ ovde greše.
    #[test]
    fn shortcuts_fail() {
        check(&[2, 11, 6, 3, 8, 10, 9], 28); // 11 + 8 + 9, svaka druga 25
        check(&[2, 1, 1, 2], 4); // preskoče se dve uzastopne
        check(&[4, 5, 4], 8); // najveća je zamka
    }

    /// Najveća ograničenja: 100 kuća, vrednost do 400.
    #[test]
    fn longest_street() {
        check(&[400; 100], 20_000);
        check(&[400; 99], 20_000);
        let only_last: Vec<i32> = (0..100).map(|i| i32::from(i == 99)).collect();
        check(&only_last, 1);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 11) % limit
        };
        for _ in 0..3_000 {
            let top = [3, 20, 401][below(3) as usize];
            let nums: Vec<i32> = (0..1 + below(13)).map(|_| below(top) as i32).collect();
            check(&nums, all_subsets(&nums));
        }
        for _ in 0..500 {
            let nums: Vec<i32> = (0..100).map(|_| below(401) as i32).collect();
            check(&nums, two_sums::rob(nums.clone()));
        }
    }
}
