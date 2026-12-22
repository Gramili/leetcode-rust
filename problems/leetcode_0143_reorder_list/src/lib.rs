//! LeetCode 143: Reorder List.
//! https://leetcode.com/problems/reorder-list/
//!
//! Lista L0 → L1 → … → Ln postaje L0 → Ln → L1 → Ln−1 → L2 → …,
//! premeštanjem čvorova; vrednosti u čvorovima ne smeju da se menjaju.

pub mod deque;
pub mod move_last;
pub mod split_reverse;

use leetcode_types::ListNode;

pub type Solver = fn(&mut Option<Box<ListNode>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("deque", deque::reorder_list),
    ("move_last", move_last::reorder_list),
    ("split_reverse", split_reverse::reorder_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    /// Adrese čvorova redom, da se vidi da su premešteni, a ne prepisani.
    fn addresses(head: &Option<Box<ListNode>>) -> Vec<*const ListNode> {
        let mut out = Vec::new();
        let mut at = head.as_deref();
        while let Some(node) = at {
            out.push(node as *const ListNode);
            at = node.next.as_deref();
        }
        out
    }

    /// Oslobađa listu čvor po čvor; obično brisanje duge liste je
    /// rekurzivno i prepuni stack.
    fn free(mut head: Option<Box<ListNode>>) {
        while let Some(mut node) = head {
            head = node.next.take();
        }
    }

    /// Redosled mesta: 0, n − 1, 1, n − 2, …
    fn order(n: usize) -> Vec<usize> {
        let (mut low, mut high) = (0, n);
        (0..n)
            .map(|i| {
                if i % 2 == 0 {
                    low += 1;
                    low - 1
                } else {
                    high -= 1;
                    high
                }
            })
            .collect()
    }

    fn check(values: &[i32]) {
        let expected: Vec<i32> = order(values.len()).iter().map(|&i| values[i]).collect();
        for (name, solve) in SOLUTIONS {
            let mut head = list_from(values);
            let before = addresses(&head);
            solve(&mut head);
            assert_eq!(list_to_vec(&head), expected, "{name}: {values:?}");
            // Isti čvorovi, samo drugim redom.
            let moved: Vec<_> = order(values.len()).iter().map(|&i| before[i]).collect();
            assert_eq!(addresses(&head), moved, "{name}: čvorovi");
            free(head);
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let mut head = list_from(&[1, 2, 3, 4]);
            solve(&mut head);
            assert_eq!(list_to_vec(&head), [1, 4, 2, 3], "{name}");
            let mut head = list_from(&[1, 2, 3, 4, 5]);
            solve(&mut head);
            assert_eq!(list_to_vec(&head), [1, 5, 2, 4, 3], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&[7]);
        check(&[7, 8]);
        check(&[7, 8, 9]);
        check(&[3, 3, 3, 3, 3]);
        check(&[1, 1000]);
    }

    #[test]
    fn largest_list() {
        let values: Vec<i32> = (0..50_000).map(|i| 1 + i % 1000).collect();
        // Spora rešenja preskače samo najduža lista.
        let expected: Vec<i32> = order(values.len()).iter().map(|&i| values[i]).collect();
        for (name, solve) in SOLUTIONS {
            if name == "move_last" {
                continue;
            }
            let mut head = list_from(&values);
            solve(&mut head);
            assert_eq!(list_to_vec(&head), expected, "{name}");
            free(head);
        }
        check(&values[..2_000]);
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
        for _ in 0..3_000 {
            let length = next(40) as usize;
            let values: Vec<i32> = (0..length).map(|_| 1 + next(1000) as i32).collect();
            check(&values);
        }
    }
}
