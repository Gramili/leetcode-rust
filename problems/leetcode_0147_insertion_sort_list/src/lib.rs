//! LeetCode 147: Insertion Sort List.
//! https://leetcode.com/problems/insertion-sort-list/
//!
//! Uredi povezanu listu rastuće, sortiranjem umetanjem.

pub mod binary_insertion;
pub mod from_start;
pub mod remember_last;
pub mod values_sort;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("values_sort", values_sort::insertion_sort_list),
    ("binary_insertion", binary_insertion::insertion_sort_list),
    ("from_start", from_start::insertion_sort_list),
    ("remember_last", remember_last::insertion_sort_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(values: &[i32]) {
        let mut expected = values.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(values));
            assert_eq!(list_to_vec(&got), expected, "{name}: {values:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[4, 2, 1, 3]));
            assert_eq!(list_to_vec(&got), [1, 2, 3, 4], "{name}");
            let got = solve(list_from(&[-1, 5, 3, 4, 0]));
            assert_eq!(list_to_vec(&got), [-1, 0, 3, 4, 5], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[7]);
        check(&[2, 1]);
        check(&[1, 2]);
        check(&[3, 3, 3]);
        check(&[-5000, 5000, -5000, 5000]);
        check(&[1, 2, 3, 4, 5, 6]);
        check(&[6, 5, 4, 3, 2, 1]);
        // Novi je manji od poslednjeg umetnutog, ali veći od prvog.
        check(&[1, 9, 5, 7, 3, 8]);
    }

    /// Čvorovi u rezultatu su oni isti koji su ušli, osim kod rešenja koje
    /// menja vrednosti; tamo čvorovi stoje, a brojevi se sele.
    #[test]
    fn who_moves_nodes() {
        fn addresses(list: &List) -> Vec<*const ListNode> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(std::ptr::from_ref)
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let list = list_from(&[3, 1, 2]);
            let before = addresses(&list);
            let after = addresses(&solve(list));
            let same_order = before == after;
            assert_eq!(same_order, name == "values_sort", "{name}");
        }
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |below: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % below
        };
        for round in 0..3_000 {
            // Svaki drugi put malo različitih vrednosti, pa ima jednakih.
            let range = if round % 2 == 0 { 5 } else { 10_001 };
            let values: Vec<i32> = (0..next(30))
                .map(|_| next(range) as i32 - range as i32 / 2)
                .collect();
            check(&values);
        }
    }

    /// Najveći ulaz: 5.000 čvorova, i nasumično i već uređeno i obrnuto.
    #[test]
    fn largest_lists() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let random: Vec<i32> = (0..5_000)
            .map(|_| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                (state % 10_001) as i32 - 5_000
            })
            .collect();
        check(&random);
        let rising: Vec<i32> = (-2_500..2_500).collect();
        check(&rising);
        let falling: Vec<i32> = rising.iter().rev().copied().collect();
        check(&falling);
    }
}
