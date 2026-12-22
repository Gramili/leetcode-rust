//! LeetCode 90: Subsets II.
//! https://leetcode.com/problems/subsets-ii/
//!
//! Svi različiti podskupovi niza u kome brojevi mogu da se ponavljaju.

pub mod backtracking;
pub mod canonical_masks;
pub mod doubling;
pub mod hash_set;

pub type Solver = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("hash_set", hash_set::subsets_with_dup),
    ("canonical_masks", canonical_masks::subsets_with_dup),
    ("backtracking", backtracking::subsets_with_dup),
    ("doubling", doubling::subsets_with_dup),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Ni redosled podskupova ni redosled brojeva u njima nije propisan.
    fn normal(mut lists: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        for list in &mut lists {
            list.sort_unstable();
        }
        lists.sort_unstable();
        lists
    }

    fn check(nums: &[i32], expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(normal(solve(nums.to_vec())), expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 2], &[&[], &[1], &[1, 2], &[1, 2, 2], &[2], &[2, 2]]);
        check(&[0], &[&[], &[0]]);
    }

    /// Jednaki brojevi ne moraju da stoje jedan do drugog.
    #[test]
    fn equal_numbers_apart() {
        check(&[2, 1, 2], &[&[], &[1], &[1, 2], &[1, 2, 2], &[2], &[2, 2]]);
    }

    #[test]
    fn all_equal() {
        for n in 1..=10 {
            let expected: Vec<Vec<i32>> = (0..=n).map(|k| vec![7; k]).collect();
            for (name, solve) in SOLUTIONS {
                assert_eq!(normal(solve(vec![7; n])), expected, "{name}: {n}");
            }
        }
    }

    /// Ako se vrednost javlja c puta, može da se uzme 0, 1, ... ili c puta.
    /// Podskupova je zato proizvod svih (c + 1).
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit as u64) as usize
        };
        for round in 0..300 {
            let range = 1 + next(21);
            let nums: Vec<i32> = (0..1 + round % 10)
                .map(|_| next(range) as i32 - 10)
                .collect();
            let times = |list: &[i32], x: i32| list.iter().filter(|&&y| y == x).count();
            let count: usize = (-10..=10).map(|x| times(&nums, x) + 1).product();
            for (name, solve) in SOLUTIONS {
                let got = normal(solve(nums.clone()));
                let what = format!("{name}: {nums:?}");
                assert_eq!(got.len(), count, "{what}");
                assert!(got.windows(2).all(|w| w[0] < w[1]), "{what}");
                for list in &got {
                    let fits = |&x: &i32| times(list, x) <= times(&nums, x);
                    assert!(list.iter().all(fits), "{what}");
                }
            }
        }
    }
}
