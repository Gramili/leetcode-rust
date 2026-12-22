//! LeetCode 92: Reverse Linked List II.
//! https://leetcode.com/problems/reverse-linked-list-ii/
//!
//! Obrni samo čvorove od mesta left do mesta right, brojano od jedan.
//! Lista ima od 1 do 500 čvorova, a važi 1 <= left <= right <= n.

pub mod in_place;
pub mod recursive;
pub mod stack;
pub mod value_swap;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("value_swap", value_swap::reverse_between),
    ("stack", stack::reverse_between),
    ("recursive", recursive::reverse_between),
    ("in_place", in_place::reverse_between),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32], left: i32, right: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = list_to_vec(&solve(list_from(values), left, right));
            assert_eq!(got, expected, "{name}: {values:?}, {left}..={right}");
        }
    }

    /// Nezavisno od lista: isti posao nad nizom.
    fn expected(values: &[i32], left: i32, right: i32) -> Vec<i32> {
        let mut out = values.to_vec();
        out[left as usize - 1..right as usize].reverse();
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], 2, 4, &[1, 4, 3, 2, 5]);
        check(&[5], 1, 1, &[5]);
    }

    /// Kad deo počinje od prvog čvora, menja se i početak liste.
    #[test]
    fn part_touches_the_ends() {
        check(&[1, 2, 3], 1, 2, &[2, 1, 3]);
        check(&[1, 2, 3], 2, 3, &[1, 3, 2]);
        check(&[1, 2, 3], 1, 3, &[3, 2, 1]);
        check(&[3, 5], 1, 2, &[5, 3]);
    }

    #[test]
    fn every_range_of_short_lists() {
        for n in 1..=12 {
            let values: Vec<i32> = (0..n).map(|i| (i * 37) % 11 - 5).collect();
            for left in 1..=n {
                for right in left..=n {
                    let want = expected(&values, left, right);
                    check(&values, left, right, &want);
                }
            }
        }
    }

    /// Najveća dužina iz zadatka i najveće vrednosti.
    #[test]
    fn longest_list() {
        let values: Vec<i32> = (0..500).map(|i| i * 2 - 500).collect();
        for (left, right) in [(1, 500), (1, 1), (500, 500), (250, 251), (2, 499)] {
            let want = expected(&values, left, right);
            check(&values, left, right, &want);
        }
    }

    /// Samo prvo rešenje menja vrednosti; ostala premeštaju čvorove, pa
    /// svaka vrednost ostaje na svojoj adresi.
    #[test]
    fn who_moves_nodes() {
        fn addresses(list: &List) -> Vec<(i32, *const ListNode)> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(|node| (node.val, std::ptr::from_ref(node)))
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[1, 2, 3, 4, 5]);
            let mut before = addresses(&list);
            before[1..4].reverse();
            let moved = addresses(&solve(list, 2, 4)) == before;
            assert_eq!(moved, name != "value_swap", "{name}");
        }
    }
}
