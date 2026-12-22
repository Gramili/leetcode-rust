//! LeetCode 19: Remove Nth Node From End of List.
//! https://leetcode.com/problems/remove-nth-node-from-end-of-list/
//!
//! Ukloni n-ti čvor brojano od kraja povezane liste i vrati njen početak.

pub mod fast_slow;
pub mod node_vector;
pub mod recursive;
pub mod two_pass;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, i32) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("node_vector", node_vector::remove_nth_from_end),
    ("recursive", recursive::remove_nth_from_end),
    ("fast_slow", fast_slow::remove_nth_from_end),
    ("two_pass", two_pass::remove_nth_from_end),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32], n: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values), n);
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}, n={n}");
        }
    }

    /// Nezavisno od lista: n-ti od kraja je n-ti u obrnutom nizu.
    fn expected(values: &[i32], n: i32) -> Vec<i32> {
        let mut out: Vec<i32> = values
            .iter()
            .rev()
            .enumerate()
            .filter(|&(i, _)| i as i32 + 1 != n)
            .map(|(_, &v)| v)
            .collect();
        out.reverse();
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5], 2, &[1, 2, 3, 5]);
        check(&[1], 1, &[]);
        check(&[1, 2], 1, &[1]);
    }

    #[test]
    fn first_and_last_node() {
        check(&[1, 2], 2, &[2]);
        check(&[4, 5, 6], 3, &[5, 6]);
        check(&[4, 5, 6], 1, &[4, 5]);
    }

    /// Uklanja se po položaju, a ne po vrednosti.
    #[test]
    fn equal_values() {
        check(&[7, 7, 8, 7], 3, &[7, 8, 7]);
        check(&[0, 0, 0], 2, &[0, 0]);
    }

    /// Sve dužine do granice zadatka i sva dozvoljena n.
    #[test]
    fn every_position_in_every_length() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for length in 1..=30 {
            let values: Vec<i32> = (0..length)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    (state % 101) as i32
                })
                .collect();
            for n in 1..=length {
                check(&values, n, &expected(&values, n));
            }
        }
    }

    /// Mnogo duže nego što zadatak dozvoljava. Dužina je ipak umerena, jer
    /// se lista oslobađa rekurzivno, pa bi milion čvorova prepunio stack.
    #[test]
    fn longer_list() {
        let values: Vec<i32> = (0..2_000).collect();
        for n in [1, 999, 2_000] {
            check(&values, n, &expected(&values, n));
        }
    }
}
