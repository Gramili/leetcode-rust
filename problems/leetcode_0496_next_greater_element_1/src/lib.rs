//! LeetCode 496: Next Greater Element I.
//! https://leetcode.com/problems/next-greater-element-i/
//!
//! `nums1` je podskup niza `nums2`, a u oba su svi brojevi različiti. Za
//! svaki broj iz `nums1` vrati prvi veći koji u `nums2` stoji desno od
//! njega, ili -1. Nizovi imaju od 1 do 1000 brojeva, od 0 do 10^4.

pub mod brute_force;
pub mod position_map;
pub mod stack_map;
pub mod stack_table;

pub type Solution = fn(Vec<i32>, Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::next_greater_element),
    ("position_map", position_map::next_greater_element),
    ("stack_map", stack_map::next_greater_element),
    ("stack_table", stack_table::next_greater_element),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums1: &[i32], nums2: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums1.to_vec(), nums2.to_vec()),
                expected,
                "{name}: {nums1:?} u {nums2:?}"
            );
        }
    }

    /// Po definiciji, preko mesta.
    fn expected(nums1: &[i32], nums2: &[i32]) -> Vec<i32> {
        let mut answer = Vec::new();
        for x in nums1 {
            let mut found = -1;
            let place = nums2.iter().position(|y| y == x).unwrap();
            for j in (place + 1..nums2.len()).rev() {
                if nums2[j] > *x {
                    found = nums2[j];
                }
            }
            answer.push(found);
        }
        answer
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 1, 2], &[1, 3, 4, 2], &[-1, 3, -1]);
        check(&[2, 4], &[1, 2, 3, 4], &[3, -1]);
    }

    #[test]
    fn borders() {
        check(&[0], &[0], &[-1]);
        check(&[0], &[0, 1], &[1]);
        check(&[0], &[1, 0], &[-1]);
        check(&[10_000], &[10_000, 0], &[-1]);
        check(&[0, 10_000], &[0, 10_000], &[10_000, -1]);
        // Prvi veći nije ni sused ni najveći desno.
        check(&[5], &[5, 3, 1, 6, 9], &[6]);
        // Jedan broj skida ceo stek.
        check(&[5, 4, 3, 2, 1], &[5, 4, 3, 2, 1, 6], &[6; 5]);
    }

    #[test]
    fn largest_input() {
        let up: Vec<i32> = (9_001..=10_000).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        let mut next: Vec<i32> = (9_002..=10_000).collect();
        next.push(-1);
        check(&up, &up, &next);
        check(&down, &down, &[-1; 1_000]);
    }

    /// Svi rasporedi brojeva od 0 do 6, uz pitanje za svaki broj.
    #[test]
    fn every_order_of_seven() {
        fn go(left: &mut Vec<i32>, made: &mut Vec<i32>) {
            if left.is_empty() {
                check(made, made, &expected(made, made));
            }
            for i in 0..left.len() {
                made.push(left.remove(i));
                go(left, made);
                left.insert(i, made.pop().unwrap());
            }
        }
        go(&mut (0..7).collect(), &mut Vec::new());
    }

    #[test]
    fn random_subsets() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        let mut all: Vec<i32> = (0..=10_000).collect();
        for _ in 0..500 {
            let n = 1 + below(200);
            for i in 0..n {
                let j = i + below(all.len() - i);
                all.swap(i, j);
            }
            let nums2 = all[..n].to_vec();
            let mut nums1 = nums2.clone();
            for i in 0..n {
                let j = i + below(n - i);
                nums1.swap(i, j);
            }
            nums1.truncate(1 + below(n));
            check(&nums1, &nums2, &expected(&nums1, &nums2));
        }
    }
}
