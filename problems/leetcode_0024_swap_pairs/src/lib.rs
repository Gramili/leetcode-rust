//! LeetCode 24: Swap Nodes in Pairs.
//! https://leetcode.com/problems/swap-nodes-in-pairs/
//!
//! Zameni svaka dva susedna čvora liste, bez menjanja vrednosti u njima.

pub mod in_place;
pub mod node_vector;
pub mod recursive;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("node_vector", node_vector::swap_pairs),
    ("recursive", recursive::swap_pairs),
    ("in_place", in_place::swap_pairs),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values));
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}");
        }
    }

    /// Nezavisno od lista: i-ti broj dolazi sa mesta suseda iz istog para.
    fn expected(values: &[i32]) -> Vec<i32> {
        (0..values.len())
            .map(|i| *values.get(i ^ 1).unwrap_or(&values[i]))
            .collect()
    }

    /// Adrese čvorova redom. Po njima se vidi da li su čvorovi premešteni
    /// ili su samo prepisane vrednosti.
    fn addresses(list: &List) -> Vec<*const ListNode> {
        std::iter::successors(list.as_deref(), |node| node.next.as_deref())
            .map(std::ptr::from_ref)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4], &[2, 1, 4, 3]);
        check(&[], &[]);
        check(&[1], &[1]);
        check(&[1, 2, 3], &[2, 1, 3]);
    }

    /// Zadatak traži zamenu čvorova, a ne vrednosti.
    #[test]
    fn nodes_move_and_values_stay() {
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[7, 7, 8, 9, 5]);
            let old = addresses(&list);
            let new = addresses(&solve(list));
            let moved = [old[1], old[0], old[3], old[2], old[4]];
            assert_eq!(new, moved, "{name}");
        }
    }

    /// Dvostruka zamena vraća polaznu listu.
    #[test]
    fn twice_is_identity() {
        for (name, solve) in SOLUTIONS {
            let values = [4, 1, 9, 9, 0, 3, 2];
            let got = solve(solve(list_from(&values)));
            assert_eq!(list_to_vec(&got), values, "{name}");
        }
    }

    /// Sve dužine do granice zadatka.
    #[test]
    fn every_length() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for length in 0..=100 {
            let values: Vec<i32> = (0..length)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    (state % 101) as i32
                })
                .collect();
            check(&values, &expected(&values));
        }
    }
}
