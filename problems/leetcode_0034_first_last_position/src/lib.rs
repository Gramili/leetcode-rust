//! LeetCode 34: Find First and Last Position of Element in Sorted Array.
//! https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/
//!
//! U sortiranom nizu sa ponavljanjima nađi prvo i poslednje mesto broja
//! `target`. Ako ga nema, vrati `[-1, -1]`. Zadatak traži O(log n).

pub mod expand;
pub mod gallop;
pub mod linear_scan;
pub mod two_boundaries;

pub type Solver = fn(Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_scan", linear_scan::search_range),
    ("expand", expand::search_range),
    ("gallop", gallop::search_range),
    ("two_boundaries", two_boundaries::search_range),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: [i32; 2]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, traži se {target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[5, 7, 7, 8, 8, 10], 8, [3, 4]);
        check(&[5, 7, 7, 8, 8, 10], 6, [-1, -1]);
        check(&[], 0, [-1, -1]);
    }

    #[test]
    fn single_number() {
        check(&[1], 1, [0, 0]);
        check(&[1], 0, [-1, -1]);
        check(&[1], 2, [-1, -1]);
    }

    #[test]
    fn extreme_values() {
        // Trik sa target + 1 bi ovde prekoračio opseg.
        check(&[1, i32::MAX, i32::MAX], i32::MAX, [1, 2]);
        check(&[i32::MIN, i32::MIN, 0], i32::MIN, [0, 1]);
    }

    /// Grupa svake dužine na svakom mestu, i na samim krajevima.
    #[test]
    fn every_group() {
        for before in 0..12 {
            for group in 0..20 {
                for after in 0..12 {
                    let nums = [vec![1; before], vec![5; group], vec![9; after]].concat();
                    let expected = if group == 0 {
                        [-1, -1]
                    } else {
                        [before as i32, (before + group) as i32 - 1]
                    };
                    check(&nums, 5, expected);
                }
            }
        }
    }

    #[test]
    fn random_against_position() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..5_000 {
            let limit = 1 + next(40);
            let mut nums: Vec<i32> = (0..next(60)).map(|_| next(limit) as i32).collect();
            nums.sort_unstable();
            let target = next(limit + 2) as i32 - 1;
            let place = |found: Option<usize>| found.map_or(-1, |i| i as i32);
            let first = place(nums.iter().position(|&x| x == target));
            let last = place(nums.iter().rposition(|&x| x == target));
            check(&nums, target, [first, last]);
        }
    }
}
