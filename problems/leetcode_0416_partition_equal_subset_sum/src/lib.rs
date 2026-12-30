//! LeetCode 416: Partition Equal Subset Sum.
//! https://leetcode.com/problems/partition-equal-subset-sum/
//!
//! Da li se dati brojevi mogu podeliti na dve grupe sa jednakim zbirom, tako
//! da je svaki broj tačno u jednoj. Brojeva ima od 1 do 200, a svaki je od 1
//! do 100.

pub mod bits;
pub mod memo;
pub mod search;
pub mod table;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("search", search::can_partition),
    ("memo", memo::can_partition),
    ("table", table::can_partition),
    ("bits", bits::can_partition),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Isto, bez obične rekurzije: ona za ovakve ulaze traje predugo.
    fn check_without_search(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS.into_iter().filter(|s| s.0 != "search") {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Nezavisan uzor: svaka podela na dve grupe, bez ikakvog računa unapred.
    fn by_definition(nums: &[i32]) -> bool {
        (0_u32..1 << nums.len()).any(|mask| {
            let (mut one, mut two) = (0, 0);
            for (i, num) in nums.iter().enumerate() {
                if mask >> i & 1 == 1 {
                    one += num;
                } else {
                    two += num;
                }
            }
            one == two
        })
    }

    /// Uzor za velike ulaze: sve moguće razlike između dve grupe.
    fn by_difference(nums: &[i32]) -> bool {
        let mut gaps = vec![true];
        for num in nums {
            let mut next = vec![false; gaps.len() + *num as usize];
            for (gap, _) in gaps.iter().enumerate().filter(|g| *g.1) {
                next[gap + *num as usize] = true;
                next[gap.abs_diff(*num as usize)] = true;
            }
            gaps = next;
        }
        gaps[0]
    }

    fn random() -> impl FnMut(usize) -> i32 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) as usize % limit) as i32
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 5, 11, 5], true);
        check(&[1, 2, 3, 5], false);
    }

    #[test]
    fn borders() {
        check(&[1], false);
        check(&[2], false); // paran zbir, a druga grupa bi bila prazna
        check(&[100], false);
        check(&[1, 1], true);
        check(&[1, 2], false);
        check(&[2, 6], false); // 6 je veće od polovine
        check(&[1, 1, 2, 4], true); // 4 je tačno polovina
        check(&[2, 2, 3, 5], false); // naviše bi 2 + 2 + 2 dalo 6
        check(&[3, 3, 3, 4, 5], true); // 5 + 4 najveća prvo, a jeste 9
    }

    #[test]
    fn word_borders() {
        // polovina i brojevi oko 63, 64 i 65
        for half in [62, 63, 64, 65, 127, 128, 129] {
            for first in [1, 2, 63, 64, 65, 100] {
                if first >= half {
                    continue;
                }
                let mut nums = vec![first];
                let mut left = half - first;
                while left > 0 {
                    let next = left.min(100);
                    nums.push(next);
                    left -= next;
                }
                nums.extend(nums.clone());
                check(&nums, true);
            }
        }
        check(&[64, 64], true);
        check(&[64, 63, 1], true);
        check(&[100, 64, 34, 66], by_definition(&[100, 64, 34, 66]));
    }

    #[test]
    fn every_small_array() {
        let mut found = 0;
        for code in 0..7_usize.pow(5) {
            let nums: Vec<i32> = (0..5)
                .map(|k| (code / 7_usize.pow(k) % 7) as i32)
                .filter(|&x| x > 0)
                .collect();
            if nums.is_empty() {
                continue;
            }
            let expected = by_definition(&nums);
            assert_eq!(by_difference(&nums), expected);
            found += usize::from(expected);
            check(&nums, expected);
        }
        assert!(found > 1_000);
    }

    #[test]
    fn small_random() {
        let mut below = random();
        for round in 0..3_000 {
            let widest = [5, 20, 100][round % 3];
            let nums: Vec<i32> = (0..=below(11)).map(|_| 1 + below(widest)).collect();
            check(&nums, by_definition(&nums));
        }
    }

    #[test]
    fn largest_inputs() {
        check(&[100; 200], true);
        check_without_search(&[100; 199], false);
        let mut nums = vec![100; 199];
        nums.push(99);
        check(&nums, false); // neparan zbir
        nums[0] = 99;
        check_without_search(&nums, true); // 99 i 99 idu u razne grupe
        nums[1] = 98;
        check_without_search(&nums, by_difference(&nums));
        check(&[1; 200], true);
    }

    #[test]
    fn large_random() {
        let mut below = random();
        for round in 0..30 {
            let n = 200 - below(20);
            let widest = [3, 10, 50][round % 3];
            // pola krugova: sami parni brojevi, pa podela često ne postoji
            let scale = 1 + (round % 2) as i32;
            let nums: Vec<i32> = (0..n).map(|_| scale * (1 + below(widest))).collect();
            check_without_search(&nums, by_difference(&nums));
        }
    }

    /// Svi parni, a polovina neparna: obična rekurzija ne odseca skoro ništa.
    #[test]
    fn hard_for_search() {
        let nums: Vec<i32> = (0..21).map(|k| 60 + 2 * k).collect();
        assert_eq!(nums.iter().sum::<i32>() % 4, 0);
        let odd_half: Vec<i32> = [58].into_iter().chain(nums[1..].to_vec()).collect();
        assert_eq!(odd_half.iter().sum::<i32>() % 4, 2);
        check(&odd_half, false);
    }
}
