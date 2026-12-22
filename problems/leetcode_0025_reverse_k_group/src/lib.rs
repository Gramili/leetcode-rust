//! LeetCode 25: Reverse Nodes in k-Group.
//! https://leetcode.com/problems/reverse-nodes-in-k-group/
//!
//! Obrni svaku grupu od k uzastopnih čvorova. Nepotpuna poslednja grupa
//! ostaje kako jeste.

pub mod in_place;
pub mod node_vector;
pub mod recursive;
pub mod stack;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("node_vector", node_vector::reverse_k_group),
    ("recursive", recursive::reverse_k_group),
    ("stack", stack::reverse_k_group),
    ("in_place", in_place::reverse_k_group),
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

    /// Nezavisno od lista: računa se sa kog mesta dolazi i-ti broj.
    fn expected(values: &[i32], k: i32) -> Vec<i32> {
        let (n, k) = (values.len(), k as usize);
        (0..n)
            .map(|i| {
                let start = i / k * k;
                let whole = start + k <= n;
                values[if whole { 2 * start + k - 1 - i } else { i }]
            })
            .collect()
    }

    /// Adrese čvorova redom: po njima se vidi da su premešteni čvorovi, a
    /// ne samo vrednosti.
    fn addresses(list: &List) -> Vec<*const ListNode> {
        std::iter::successors(list.as_deref(), |node| node.next.as_deref())
            .map(std::ptr::from_ref)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], 2, &[2, 1, 4, 3, 5]);
        check(&[1, 2, 3, 4, 5], 3, &[3, 2, 1, 4, 5]);
    }

    #[test]
    fn group_of_one_and_whole_list() {
        check(&[1], 1, &[1]);
        check(&[4, 5, 6], 1, &[4, 5, 6]);
        check(&[4, 5, 6], 3, &[6, 5, 4]);
    }

    /// Nepotpuna grupa se ne dira, ma koliko joj malo nedostajalo.
    #[test]
    fn incomplete_group_stays() {
        check(&[1, 2, 3, 4, 5], 4, &[4, 3, 2, 1, 5]);
        check(&[1, 2, 3, 4, 5, 6, 7], 4, &[4, 3, 2, 1, 5, 6, 7]);
    }

    #[test]
    fn nodes_move_and_values_stay() {
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[7, 7, 8, 9, 5]);
            let old = addresses(&list);
            let new = addresses(&solve(list, 3));
            let moved = [old[2], old[1], old[0], old[3], old[4]];
            assert_eq!(new, moved, "{name}");
        }
    }

    #[test]
    fn every_length_and_every_k() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for length in 1..=30 {
            let values: Vec<i32> = (0..length)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    (state % 1001) as i32
                })
                .collect();
            for k in 1..=length {
                check(&values, k, &expected(&values, k));
            }
        }
    }

    /// Najveća dužina iz zadatka. Za k = 1 je rekurzija tada najdublja.
    #[test]
    fn longest_list() {
        let values: Vec<i32> = (0..5_000).map(|v| v % 1001).collect();
        for k in [1, 2, 7, 2_500, 4_999, 5_000] {
            check(&values, k, &expected(&values, k));
        }
    }
}
