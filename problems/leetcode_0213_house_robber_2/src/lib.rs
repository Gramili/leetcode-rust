//! LeetCode 213: House Robber II.
//! https://leetcode.com/problems/house-robber-ii/
//!
//! Najveći zbir brojeva postavljenih u krug, a da nijedna dva nisu susedna.

pub mod every_cut;
pub mod every_subset;
pub mod one_pass;
pub mod two_cuts;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("every_subset", every_subset::rob),
    ("every_cut", every_cut::rob),
    ("two_cuts", two_cuts::rob),
    ("one_pass", one_pass::rob),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Svi podskupovi ne idu na duge krugove.
    const LONGEST_FOR_EVERY_SUBSET: usize = 14;

    /// Uzor, nezavisan od rešenja: o svakoj kući se odlučuje rekurzijom, a
    /// pamti se da li su uzete prva i prethodna.
    fn by_definition(nums: &[i32], i: usize, first: bool, last: bool) -> i32 {
        if i == nums.len() {
            return 0;
        }
        let skip = by_definition(nums, i + 1, first, false);
        let closes = i > 0 && i + 1 == nums.len() && first;
        if last || closes {
            return skip;
        }
        let take = nums[i] + by_definition(nums, i + 1, first || i == 0, true);
        skip.max(take)
    }

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            if name != "every_subset" || nums.len() <= LONGEST_FOR_EVERY_SUBSET {
                assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 3, 2], 3);
        check(&[1, 2, 3, 1], 4);
        check(&[1, 2, 3], 3);
    }

    /// Jedna kuća je i prva i poslednja, a dve su susedi sa obe strane.
    #[test]
    fn small_circles() {
        check(&[], 0); // ne dolazi iz zadatka, ali nijedno ne puca
        check(&[0], 0);
        check(&[7], 7);
        check(&[5, 9], 9);
        check(&[9, 5], 9);
        check(&[4, 4, 4], 4); // svake dve od tri su susedi
        check(&[0, 0, 0, 0], 0);
    }

    /// Od ulice se ne može samo oduzeti manja od prve i poslednje kuće.
    #[test]
    fn subtracting_an_end_fails() {
        let nums = [8, 3, 5, 9, 1, 7];
        // ulica: 8 + 9 + 7 = 24, bez manje od ivičnih 17; a 3 + 9 + 7 je više
        check(&nums, 19);
        check(&[6, 5, 1, 5, 6], 11); // ulica 13, bez jedne ivične 7
    }

    /// Najveća ograničenja: 100 kuća, vrednost do 1000.
    #[test]
    fn longest_circle() {
        check(&[1000; 100], 50_000);
        check(&[1000; 99], 49_000); // neparan krug: u ulici bi bilo 50.000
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
            let top = [3, 20, 1001][below(3) as usize];
            let nums: Vec<i32> = (0..1 + below(12)).map(|_| below(top) as i32).collect();
            check(&nums, by_definition(&nums, 0, false, false));
        }
        for _ in 0..500 {
            let nums: Vec<i32> = (0..100).map(|_| below(1001) as i32).collect();
            check(&nums, every_cut::rob(nums.clone()));
        }
    }
}
