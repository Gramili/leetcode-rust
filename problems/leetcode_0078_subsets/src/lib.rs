//! LeetCode 78: Subsets.
//! https://leetcode.com/problems/subsets/
//!
//! Svi podskupovi niza različitih brojeva, zajedno sa praznim.

pub mod backtracking;
pub mod bitmasks;
pub mod doubling;

pub type Solver = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("backtracking", backtracking::subsets),
    ("bitmasks", bitmasks::subsets),
    ("doubling", doubling::subsets),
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
        let expected: &[&[i32]] = &[&[], &[1], &[1, 2], &[1, 2, 3], &[1, 3], &[2], &[2, 3], &[3]];
        check(&[1, 2, 3], expected);
        check(&[0], &[&[], &[0]]);
    }

    #[test]
    fn order_does_not_matter() {
        check(&[7, -2], &[&[], &[-2], &[-2, 7], &[7]]);
    }

    /// Nasumični nizovi svih dozvoljenih dužina: 2ⁿ različitih podskupova,
    /// i svaki ima samo brojeve iz niza. To zajedno znači da su tu svi.
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit) as usize
        };
        for round in 0..100 {
            let mut pool: Vec<i32> = (-10..=10).collect();
            let nums: Vec<i32> = (0..1 + round % 10)
                .map(|_| pool.swap_remove(next(pool.len() as u64)))
                .collect();
            for (name, solve) in SOLUTIONS {
                let got = normal(solve(nums.clone()));
                let what = format!("{name}: {nums:?}");
                assert_eq!(got.len(), 1 << nums.len(), "{what}");
                assert!(got.windows(2).all(|w| w[0] < w[1]), "{what}");
                for list in &got {
                    assert!(list.is_sorted_by(|a, b| a < b), "{what}");
                    assert!(list.iter().all(|x| nums.contains(x)), "{what}");
                }
            }
        }
    }
}
