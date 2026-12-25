//! LeetCode 328: Odd Even Linked List.
//! https://leetcode.com/problems/odd-even-linked-list/
//!
//! Prvo čvorovi sa neparnih mesta (1, 3, 5...), pa čvorovi sa parnih, a
//! redosled unutar obe grupe ostaje. Traži se O(n) vremena i O(1) dodatne
//! memorije. Čvorova je od 0 do 10^4, a vrednosti su od -10^6 do 10^6.

pub mod node_vector;
pub mod pull_out_even;
pub mod recursive;
pub mod two_lists;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("node_vector", node_vector::odd_even_list),
    ("recursive", recursive::odd_even_list),
    ("pull_out_even", pull_out_even::odd_even_list),
    ("two_lists", two_lists::odd_even_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    /// Čvorovi redom, kao (adresa, vrednost). Po adresi se vidi da su
    /// premešteni sami čvorovi, a ne vrednosti u njima.
    fn nodes(list: &List) -> Vec<(*const ListNode, i32)> {
        std::iter::successors(list.as_deref(), |node| node.next.as_deref())
            .map(|node| (std::ptr::from_ref(node), node.val))
            .collect()
    }

    fn check(values: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let list = list_from(values);
            let before = nodes(&list);
            let place = |first: usize| before.iter().copied().skip(first).step_by(2);
            let expected: Vec<_> = place(0).chain(place(1)).collect();
            assert_eq!(nodes(&solve(list)), expected, "{name}: {values:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let got = solve(list_from(&[1, 2, 3, 4, 5]));
            assert_eq!(list_to_vec(&got), [1, 3, 5, 2, 4], "{name}");
            let got = solve(list_from(&[2, 1, 3, 5, 6, 4, 7]));
            assert_eq!(list_to_vec(&got), [2, 3, 6, 7, 1, 5, 4], "{name}");
        }
    }

    /// Sve dužine od 0 do 50: paran i neparan broj čvorova završavaju
    /// petlju na različitom mestu.
    #[test]
    fn every_short_length() {
        for n in 0..=50 {
            check(&(1..=n).collect::<Vec<_>>());
            check(&(0..n).map(|i| i * 7 % 5 - 2).collect::<Vec<_>>());
            check(&vec![4; n as usize]);
        }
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
        for _ in 0..1_000 {
            let n = next(300);
            let values: Vec<i32> = (0..n).map(|_| next(2_000_001) as i32 - 1_000_000).collect();
            check(&values);
        }
    }

    /// Najduža lista. Rekurzija i brisanje liste idu u dubinu, pa test ima
    /// svoju nit sa 64 MB za stack.
    #[test]
    fn longest() {
        std::thread::Builder::new()
            .stack_size(64 << 20)
            .spawn(|| {
                check(&(0..10_000).collect::<Vec<_>>());
                check(&(0..9_999).rev().collect::<Vec<_>>());
            })
            .unwrap()
            .join()
            .unwrap();
    }
}
