//! LeetCode 23: Merge k Sorted Lists.
//! https://leetcode.com/problems/merge-k-sorted-lists/
//!
//! Spoji k sortiranih povezanih lista u jednu sortiranu.

pub mod heap;
pub mod one_by_one;
pub mod pairwise;
pub mod sort_nodes;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(Vec<List>) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("sort_nodes", sort_nodes::merge_k_lists),
    ("one_by_one", one_by_one::merge_k_lists),
    ("heap", heap::merge_k_lists),
    ("pairwise", pairwise::merge_k_lists),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(lists: &[Vec<i32>]) {
        let mut expected = lists.concat();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let got = solve(lists.iter().map(|v| list_from(v)).collect());
            assert_eq!(list_to_vec(&got), expected, "{name}: {lists:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[vec![1, 4, 5], vec![1, 3, 4], vec![2, 6]]);
        check(&[]);
        check(&[vec![]]);
    }

    #[test]
    fn empty_lists_between_others() {
        check(&[vec![], vec![2, 3], vec![], vec![1], vec![]]);
        check(&[vec![], vec![], vec![]]);
        check(&[vec![5, 6], vec![]]);
    }

    /// Svaki broj lista do 20: ispravno mora da radi i kad neka u krugu
    /// ostane bez para.
    #[test]
    fn every_count() {
        for k in 1..=20 {
            check(&(0..k).map(|i| vec![k - i, k + i]).collect::<Vec<_>>());
        }
    }

    #[test]
    fn equal_and_extreme_values() {
        check(&[vec![4, 4], vec![4], vec![4, 4, 4]]);
        check(&[vec![-10_000, 10_000], vec![-10_000, 0], vec![10_000]]);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |below: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % below
        };
        for round in 0..1_000 {
            let range = if round % 2 == 0 { 6 } else { 20_001 };
            let lists: Vec<Vec<i32>> = (0..next(10))
                .map(|_| {
                    let mut v: Vec<i32> = (0..next(7))
                        .map(|_| next(range) as i32 - range as i32 / 2)
                        .collect();
                    v.sort_unstable();
                    v
                })
                .collect();
            check(&lists);
        }
    }

    /// Najviše lista koliko zadatak dozvoljava. Ukupno je čvorova manje
    /// od granice, jer se i rezultat oslobađa rekurzivno.
    #[test]
    fn many_short_lists() {
        check(
            &(0..10_000)
                .map(|i| {
                    if i % 5 == 0 {
                        vec![i * 7 % 1_000]
                    } else {
                        vec![]
                    }
                })
                .collect::<Vec<_>>(),
        );
    }
}
