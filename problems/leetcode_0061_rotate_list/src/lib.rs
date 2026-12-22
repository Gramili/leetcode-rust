//! LeetCode 61: Rotate List.
//! https://leetcode.com/problems/rotate-list/
//!
//! Pomeri povezanu listu za k mesta udesno: čvorovi koji ispadnu sa kraja
//! vraćaju se na početak. Lista ima do 500 čvorova, a k ide do 2 · 10^9.

pub mod cut_and_join;
pub mod node_vector;
pub mod one_by_one;
pub mod three_reversals;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("one_by_one", one_by_one::rotate_right),
    ("node_vector", node_vector::rotate_right),
    ("three_reversals", three_reversals::rotate_right),
    ("cut_and_join", cut_and_join::rotate_right),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32], k: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values), k);
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}, k={k}");
        }
    }

    /// Nezavisno od lista: čvor sa mesta i završava na (i + k) % n.
    fn expected(values: &[i32], k: i32) -> Vec<i32> {
        let mut out = vec![0; values.len()];
        for (i, &value) in values.iter().enumerate() {
            out[(i + k as usize) % values.len()] = value;
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], 2, &[4, 5, 1, 2, 3]);
        check(&[0, 1, 2], 4, &[2, 0, 1]);
    }

    #[test]
    fn empty_and_single() {
        for k in [0, 1, 2, 2_000_000_000] {
            check(&[], k, &[]);
            check(&[7], k, &[7]);
        }
    }

    /// Ceo broj krugova vraća listu na početak.
    #[test]
    fn full_turns() {
        for k in [0, 3, 6, 1_999_999_998] {
            check(&[1, 2, 3], k, &[1, 2, 3]);
        }
    }

    #[test]
    fn largest_k() {
        // 2 000 000 000 = 7 · 285 714 285 + 5
        check(
            &[1, 2, 3, 4, 5, 6, 7],
            2_000_000_000,
            &[3, 4, 5, 6, 7, 1, 2],
        );
    }

    #[test]
    fn every_length_and_shift() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for length in 1..=20 {
            let values: Vec<i32> = (0..length)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    (state % 201) as i32 - 100
                })
                .collect();
            for k in 0..=2 * length + 1 {
                check(&values, k, &expected(&values, k));
            }
        }
    }

    /// Najveća dužina iz zadatka.
    #[test]
    fn longest_list() {
        let values: Vec<i32> = (0..500).collect();
        for k in [1, 250, 499, 500, 2_000_000_000, 1_999_999_999] {
            check(&values, k, &expected(&values, k));
        }
    }

    /// Premeštaju se čvorovi, a ne vrednosti: svaka vrednost posle
    /// pomeranja i dalje stoji na istoj adresi.
    #[test]
    fn nodes_keep_their_addresses() {
        fn addresses(list: &List) -> Vec<(i32, *const ListNode)> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(|node| (node.val, std::ptr::from_ref(node)))
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[1, 2, 3, 4, 5]);
            let mut before = addresses(&list);
            before.rotate_right(2);
            assert_eq!(addresses(&solve(list, 2)), before, "{name}");
        }
    }
}
