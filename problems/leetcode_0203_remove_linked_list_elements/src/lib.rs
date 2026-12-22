//! LeetCode 203: Remove Linked List Elements.
//! https://leetcode.com/problems/remove-linked-list-elements/
//!
//! Iz povezane liste izbaci svaki čvor čija je vrednost val.

pub mod guard_node;
pub mod in_place;
pub mod rebuild;
pub mod recursive;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("rebuild", rebuild::remove_elements),
    ("recursive", recursive::remove_elements),
    ("guard_node", guard_node::remove_elements),
    ("in_place", in_place::remove_elements),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32], val: i32) {
        // Nezavisno od lista: isti posao nad nizom.
        let mut expected = values.to_vec();
        expected.retain(|&x| x != val);
        for (name, solve) in SOLUTIONS {
            let got = list_to_vec(&solve(list_from(values), val));
            assert_eq!(got, expected, "{name}: {values:?}, {val}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[1, 2, 6, 3, 4, 5, 6]), 6);
            assert_eq!(list_to_vec(&got), [1, 2, 3, 4, 5], "{name}");
            assert_eq!(solve(None, 1), None, "{name}");
            assert_eq!(solve(list_from(&[7, 7, 7, 7]), 7), None, "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[5], 5);
        check(&[5], 6);
        check(&[6, 1], 6);
        check(&[1, 6], 6);
        check(&[6, 6, 1, 6, 6, 3, 6], 6);
        // Nula je dozvoljena kao val, a u listi je nema.
        check(&[1, 50, 1], 0);
    }

    /// Svaki raspored viškova u listama do deset čvorova.
    #[test]
    fn every_pattern_of_short_lists() {
        for length in 0..=10 {
            for pattern in 0u32..1 << length {
                let values: Vec<i32> = (0..length)
                    .map(|i| if pattern >> i & 1 == 1 { 50 } else { i + 1 })
                    .collect();
                check(&values, 50);
            }
        }
    }

    #[test]
    fn longest_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for range in [1, 2, 50] {
            let values: Vec<i32> = (0..10_000).map(|_| 1 + next(range) as i32).collect();
            for val in [0, 1, 2, 50] {
                check(&values, val);
            }
        }
    }

    /// Samo rešenje preko niza pravi nove čvorove; ostala vraćaju iste.
    #[test]
    fn who_keeps_the_nodes() {
        fn addresses(list: &List) -> Vec<*const ListNode> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(std::ptr::from_ref)
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[6, 1, 6, 6, 3]);
            let old = addresses(&list);
            let same = addresses(&solve(list, 6)) == [old[1], old[4]];
            assert_eq!(same, name != "rebuild", "{name}");
        }
    }
}
