//! LeetCode 83: Remove Duplicates from Sorted List.
//! https://leetcode.com/problems/remove-duplicates-from-sorted-list/
//!
//! U sortiranoj povezanoj listi ostavi svaku vrednost samo jednom.

pub mod in_place;
pub mod rebuild;
pub mod recursive;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("rebuild", rebuild::delete_duplicates),
    ("recursive", recursive::delete_duplicates),
    ("in_place", in_place::delete_duplicates),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};
    use std::collections::BTreeSet;

    fn check(values: &[i32]) {
        // Nezavisno od lista: uređen skup istih vrednosti.
        let expected: Vec<i32> = BTreeSet::from_iter(values).into_iter().copied().collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values));
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[1, 1, 2]));
            assert_eq!(list_to_vec(&got), [1, 2], "{name}");
            let got = solve(list_from(&[1, 1, 2, 3, 3]));
            assert_eq!(list_to_vec(&got), [1, 2, 3], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[5]);
        check(&[5, 5]);
        check(&[-100, -100, -100, -100]);
        check(&[-100, 0, 100]);
        check(&[0, 1, 1]);
        check(&[7; 300]);
    }

    /// Izmena u mestu ne pravi nove čvorove: ostaje prvi iz svake grupe.
    #[test]
    fn in_place_keeps_first_of_group() {
        let list = list_from(&[1, 1, 2, 3, 3]);
        let nodes = |list: &List| -> Vec<*const ListNode> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(std::ptr::from_ref)
                .collect()
        };
        let old = nodes(&list);
        let new = nodes(&in_place::delete_duplicates(list));
        assert_eq!(new, [old[0], old[2], old[3]]);
    }

    #[test]
    fn random_sorted_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (length, range) = (next(40), 1 + next(30));
            let mut values: Vec<i32> = (0..length).map(|_| next(range) as i32 - 15).collect();
            values.sort_unstable();
            check(&values);
        }
        let mut longest: Vec<i32> = (0..300).map(|_| next(201) as i32 - 100).collect();
        longest.sort_unstable();
        check(&longest);
    }
}
