//! LeetCode 82: Remove Duplicates from Sorted List II.
//! https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/
//!
//! Iz sortirane povezane liste izbaci svaku vrednost koja se ponavlja.

pub mod count_table;
pub mod guard_node;
pub mod in_place;
pub mod recursive;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("count_table", count_table::delete_duplicates),
    ("recursive", recursive::delete_duplicates),
    ("guard_node", guard_node::delete_duplicates),
    ("in_place", in_place::delete_duplicates),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32]) {
        // Nezavisno od redosleda: koliko puta se vrednost javlja u celoj listi.
        let expected: Vec<i32> = (values.iter().copied())
            .filter(|x| values.iter().filter(|y| *y == x).count() == 1)
            .collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values));
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[1, 2, 3, 3, 4, 4, 5]));
            assert_eq!(list_to_vec(&got), [1, 2, 5], "{name}");
            let got = solve(list_from(&[1, 1, 1, 2, 3]));
            assert_eq!(list_to_vec(&got), [2, 3], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[5]);
        check(&[5, 5]);
        check(&[1, 1, 2, 2]);
        check(&[1, 2, 2]);
        check(&[1, 1, 2]);
        check(&[-100, -100, 0, 100, 100]);
        check(&[-100, 100]);
        check(&[7; 300]);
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
            let (length, range) = (next(40), 1 + next(60));
            let mut values: Vec<i32> = (0..length).map(|_| next(range) as i32 - 30).collect();
            values.sort_unstable();
            check(&values);
        }
        let mut longest: Vec<i32> = (0..300).map(|_| next(201) as i32 - 100).collect();
        longest.sort_unstable();
        check(&longest);
    }
}
