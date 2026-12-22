//! LeetCode 148: Sort List.
//! https://leetcode.com/problems/sort-list/
//!
//! Uredi povezanu listu rastuće, u O(n log n) vremena, a po mogućstvu i
//! sa O(1) dodatne memorije.

pub mod bottom_up;
pub mod counter;
pub mod top_down;
pub mod values_sort;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("values_sort", values_sort::sort_list),
    ("top_down", top_down::sort_list),
    ("bottom_up", bottom_up::sort_list),
    ("counter", counter::sort_list),
];

/// Oslobodi listu čvor po čvor. Podrazumevano oslobađanje je rekurzivno,
/// pa bi dugačka lista u testu, sa malim stack-om niti, prepunila stack.
pub fn free(mut list: List) {
    while let Some(mut node) = list {
        list = node.next.take();
    }
}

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
            free(got);
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 2, 1, 3]);
        check(&[-1, 5, 3, 4, 0]);
        check(&[]);
    }

    #[test]
    fn edge_cases() {
        check(&[7]);
        check(&[2, 1]);
        check(&[1, 2]);
        check(&[3, 3, 3]);
        check(&[-100_000, 100_000, -100_000, 100_000]);
        check(&[1, 2, 3, 4, 5, 6, 7]);
        check(&[7, 6, 5, 4, 3, 2, 1]);
    }

    /// Sve dužine od 0 do 70 prolaze kroz neparne polovine i nepune
    /// prolaze, i kroz brojač sa raznim popunjenim mestima.
    #[test]
    fn every_length() {
        for n in 0..70 {
            let values: Vec<i32> = (0..n).map(|i| (i * 37 % 11) - 5).collect();
            check(&values);
        }
    }

    /// Spajanje uzima čvorove, ne kopira ih; vrednosti menja samo jedno.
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
            assert_eq!(before == after, name == "values_sort", "{name}");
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
            let range = if round % 2 == 0 { 5 } else { 200_001 };
            let values: Vec<i32> = (0..next(40))
                .map(|_| next(range) as i32 - range as i32 / 2)
                .collect();
            check(&values);
        }
    }

    /// Najveći ulaz, 50.000 čvorova: nasumično, uređeno i obrnuto.
    #[test]
    fn largest_lists() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let random: Vec<i32> = (0..50_000)
            .map(|_| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                (state % 200_001) as i32 - 100_000
            })
            .collect();
        check(&random);
        let rising: Vec<i32> = (-25_000..25_000).collect();
        check(&rising);
        let falling: Vec<i32> = rising.iter().rev().copied().collect();
        check(&falling);
    }
}
