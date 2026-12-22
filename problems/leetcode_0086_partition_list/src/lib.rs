//! LeetCode 86: Partition List.
//! https://leetcode.com/problems/partition-list/
//!
//! Premesti čvorove manje od x ispred ostalih, bez promene redosleda unutar
//! obe grupe.

pub mod node_vectors;
pub mod pull_out_large;
pub mod recursive;
pub mod two_lists;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("node_vectors", node_vectors::partition),
    ("recursive", recursive::partition),
    ("two_lists", two_lists::partition),
    ("pull_out_large", pull_out_large::partition),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::list_from;

    /// Čvorovi redom, kao (adresa, vrednost). Po adresi se vidi da li su
    /// jednake vrednosti zamenile mesta.
    fn nodes(list: &List) -> Vec<(*const ListNode, i32)> {
        std::iter::successors(list.as_deref(), |node| node.next.as_deref())
            .map(|node| (std::ptr::from_ref(node), node.val))
            .collect()
    }

    fn check(values: &[i32], x: i32) {
        for (name, solve) in SOLUTIONS {
            let list = list_from(values);
            let mut expected = nodes(&list);
            // Stabilno sortiranje po odgovoru na pitanje „da li je veliki“.
            expected.sort_by_key(|&(_, val)| val >= x);
            assert_eq!(nodes(&solve(list, x)), expected, "{name}: {values:?}, {x}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let values = |list| nodes(&list).into_iter().map(|n| n.1).collect::<Vec<_>>();
            let got = solve(list_from(&[1, 4, 3, 2, 5, 2]), 3);
            assert_eq!(values(got), [1, 2, 2, 4, 3, 5], "{name}");
            let got = solve(list_from(&[2, 1]), 2);
            assert_eq!(values(got), [1, 2], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[], 0);
        check(&[1], 0);
        check(&[1], 2);
        check(&[3, 3, 3], 3);
        check(&[1, 2, 3], 200);
        check(&[1, 2, 3], -200);
        check(&[5, 4, 1, 2], 3);
        check(&[-100, 100, -100, 100], 0);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..3_000 {
            let length = if round % 100 == 0 { 200 } else { next(30) };
            let values: Vec<i32> = (0..length).map(|_| next(21) as i32 - 10).collect();
            check(&values, next(25) as i32 - 12);
        }
    }
}
