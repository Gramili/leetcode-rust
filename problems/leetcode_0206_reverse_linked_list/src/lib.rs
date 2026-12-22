//! LeetCode 206: Reverse Linked List.
//! https://leetcode.com/problems/reverse-linked-list/
//!
//! Obrni povezanu listu i vrati njen novi početak.

pub mod iterative;
pub mod recursive;
pub mod values_in_array;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("values_in_array", values_in_array::reverse_list),
    ("recursive", recursive::reverse_list),
    ("iterative", iterative::reverse_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32]) {
        // Nezavisno od lista: isti posao nad nizom.
        let mut expected = values.to_vec();
        expected.reverse();
        for (name, solve) in SOLUTIONS {
            let got = list_to_vec(&solve(list_from(values)));
            assert_eq!(got, expected, "{name}: {values:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[1, 2, 3, 4, 5]));
            assert_eq!(list_to_vec(&got), [5, 4, 3, 2, 1], "{name}");
            assert_eq!(list_to_vec(&solve(list_from(&[1, 2]))), [2, 1], "{name}");
            assert_eq!(solve(None), None, "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[7]);
        check(&[-5000, 5000]);
        check(&[3, 3, 1]);
        check(&[0; 20]);
    }

    /// Sve dužine do 200, pa najveća iz zadatka.
    #[test]
    fn many_lengths() {
        for n in (0..200).chain([5_000]) {
            let values: Vec<i32> = (0..n).map(|i| (i * 7919) % 10_001 - 5_000).collect();
            check(&values);
        }
    }

    /// Samo rešenje preko niza menja vrednosti; ostala premeštaju čvorove,
    /// pa svaka vrednost ostaje na svojoj adresi.
    #[test]
    fn who_moves_nodes() {
        fn addresses(list: &List) -> Vec<(i32, *const ListNode)> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(|node| (node.val, std::ptr::from_ref(node)))
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[1, 2, 3, 4]);
            let mut before = addresses(&list);
            before.reverse();
            let moved = addresses(&solve(list)) == before;
            assert_eq!(moved, name != "values_in_array", "{name}");
        }
    }
}
