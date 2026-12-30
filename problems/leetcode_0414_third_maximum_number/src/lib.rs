//! LeetCode 414: Third Maximum Number.
//! https://leetcode.com/problems/third-maximum-number/
//!
//! Vrati treći po veličini različit broj u nizu, a ako različitih nema tri,
//! najveći. Niz ima od 1 do 10^4 brojeva, bilo kojih iz raspona tipa i32.
//! Dodatno pitanje traži O(n) vremena.

pub mod ordered_set;
pub mod sorting;
pub mod three_variables;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("sorting", sorting::third_max),
    ("ordered_set", ordered_set::third_max),
    ("three_variables", three_variables::third_max),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor: tri puta najveći od onih koji su manji od prethodnog.
    fn expected(nums: &[i32]) -> i32 {
        let below = |top: i32| nums.iter().copied().filter(|x| *x < top).max();
        let first = *nums.iter().max().unwrap();
        below(first).and_then(below).unwrap_or(first)
    }

    fn check(nums: &[i32], answer: i32) {
        assert_eq!(expected(nums), answer, "uzor: {nums:?}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), answer, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 1], 1);
        check(&[1, 2], 2);
        check(&[2, 2, 3, 1], 1);
    }

    #[test]
    fn fewer_than_three_distinct() {
        check(&[7], 7);
        check(&[7, 7, 7, 7], 7);
        check(&[1, 2, 2, 1, 1], 2);
        check(&[2, 1, 2], 2);
    }

    /// Najmanji broj tipa je običan broj, a ne znak za prazno mesto.
    #[test]
    fn smallest_value_is_a_number() {
        check(&[1, 2, i32::MIN], i32::MIN);
        check(&[i32::MIN, 1, 2], i32::MIN);
        check(&[1, i32::MIN, 1, 2, i32::MIN], i32::MIN);
        check(&[i32::MIN, 1], 1);
        check(&[i32::MIN; 4], i32::MIN);
        check(&[i32::MAX, i32::MIN, 0], i32::MIN);

        // isti postupak sa i32::MIN kao praznim mestom ovde pogreši
        let wrong = |nums: &[i32]| {
            let mut top = [i32::MIN; 3];
            for &x in nums {
                if !top.contains(&x) && x > top[2] {
                    top[2] = x;
                    top.sort_unstable_by(|a, b| b.cmp(a));
                }
            }
            if top[2] == i32::MIN { top[0] } else { top[2] }
        };
        assert_eq!(wrong(&[3, 2, 1]), 1);
        assert_eq!(wrong(&[1, 2, i32::MIN]), 2); // treba i32::MIN
    }

    /// Svaki redosled i svako ponavljanje do šest brojeva od četiri vrste.
    #[test]
    fn all_short_arrays() {
        const VALUES: [i32; 4] = [i32::MIN, -1, 0, i32::MAX];
        for n in 1..=6_u32 {
            for mut code in 0..4_usize.pow(n) {
                let mut nums = Vec::new();
                for _ in 0..n {
                    nums.push(VALUES[code % 4]);
                    code /= 4;
                }
                check(&nums, expected(&nums));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state >> 20
        };
        for round in 0..20_000 {
            let n = 1 + next() as usize % 20;
            let nums: Vec<i32> = (0..n)
                .map(|_| match round % 2 {
                    0 => next() as i32,
                    _ => next() as i32 % 6,
                })
                .collect();
            check(&nums, expected(&nums));
        }
    }

    #[test]
    fn longest() {
        let rising: Vec<i32> = (0..10_000).collect();
        check(&rising, 9_997);
        check(&rising.iter().rev().copied().collect::<Vec<_>>(), 9_997);
        check(&[5; 10_000], 5);
    }
}
