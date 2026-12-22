//! LeetCode 21: Merge Two Sorted Lists.
//! https://leetcode.com/problems/merge-two-sorted-lists/
//!
//! Spoji dve sortirane povezane liste u jednu sortiranu, od istih čvorova.

pub mod node_by_node;
pub mod recursive;
pub mod sort_nodes;
pub mod swap_tails;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("sort_nodes", sort_nodes::merge_two_lists),
    ("recursive", recursive::merge_two_lists),
    ("node_by_node", node_by_node::merge_two_lists),
    ("swap_tails", swap_tails::merge_two_lists),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(a: &[i32], b: &[i32]) {
        let mut expected = [a, b].concat();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(a), list_from(b));
            assert_eq!(list_to_vec(&got), expected, "{name}: {a:?} i {b:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 4], &[1, 3, 4]);
        check(&[], &[]);
        check(&[], &[0]);
    }

    #[test]
    fn one_list_is_empty() {
        check(&[3, 5, 8], &[]);
        check(&[], &[3, 5, 8]);
    }

    /// Jedna lista je cela ispred druge, u oba redosleda.
    #[test]
    fn no_overlap() {
        check(&[1, 2, 3], &[4, 5]);
        check(&[4, 5], &[1, 2, 3]);
    }

    #[test]
    fn equal_and_negative_values() {
        check(&[7, 7, 7], &[7, 7]);
        check(&[-100, -5, -5, 0], &[-5, 0, 100]);
        check(&[2], &[2]);
    }

    /// Čvorovi moraju da budu isti oni koji su ušli, a ne njihove kopije.
    #[test]
    fn nodes_are_reused() {
        fn addresses(list: &List) -> Vec<*const ListNode> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(std::ptr::from_ref)
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let (a, b) = (list_from(&[1, 4, 6]), list_from(&[2, 4, 9, 9]));
            let mut before = [addresses(&a), addresses(&b)].concat();
            let mut after = addresses(&solve(a, b));
            before.sort_unstable();
            after.sort_unstable();
            assert_eq!(before, after, "{name}");
        }
    }

    /// Sve dužine do 8, sa malo različitih vrednosti, pa ima ponavljanja.
    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |below: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % below
        };
        for round in 0..2_000 {
            let range = if round % 2 == 0 { 5 } else { 201 };
            let mut list = || {
                let mut v: Vec<i32> = (0..next(9))
                    .map(|_| next(range) as i32 - range as i32 / 2)
                    .collect();
                v.sort_unstable();
                v
            };
            check(&list(), &list());
        }
    }

    /// Mnogo duže nego što zadatak dozvoljava. Dužina je ipak umerena, jer
    /// se lista i oslobađa rekurzivno.
    #[test]
    fn longer_lists() {
        let a: Vec<i32> = (0..1_000).map(|v| v * 2).collect();
        let b: Vec<i32> = (0..1_000).map(|v| v * 3).collect();
        check(&a, &b);
    }
}
