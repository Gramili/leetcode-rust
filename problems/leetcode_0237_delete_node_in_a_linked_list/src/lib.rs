//! LeetCode 237: Delete Node in a Linked List.
//! https://leetcode.com/problems/delete-node-in-a-linked-list/
//!
//! Izbriši čvor iz povezane liste, a dat je samo taj čvor, bez početka
//! liste. Čvorova je od 2 do 1.000, vrednosti su različite, od −1.000 do
//! 1.000, i čvor nije poslednji. „Izbriši“ znači: vrednost više nije u
//! listi, čvorova je za jedan manje, a ostale vrednosti su istim redom.
//!
//! LeetCode za ovaj zadatak nema Rust. Oblik `fn delete_node(&mut ListNode)`
//! je prevod potpisa iz drugih jezika, `deleteNode(ListNode node)`: dobija
//! se jedan čvor koji sme da se menja, i ništa ispred njega.

pub mod copy_next;
pub mod shift_values;

use leetcode_types::ListNode;

pub type Solver = fn(&mut ListNode);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] = [
    ("shift_values", shift_values::delete_node),
    ("copy_next", copy_next::delete_node),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    type List = Option<Box<ListNode>>;

    /// Čvor na mestu `at`, brojano od nule.
    fn node_at(list: &mut List, at: usize) -> &mut ListNode {
        let mut node = list.as_deref_mut().unwrap();
        for _ in 0..at {
            node = node.next.as_deref_mut().unwrap();
        }
        node
    }

    fn check(values: &[i32], at: usize) {
        // Nezavisno od lista: isto brisanje iz niza.
        let mut expected = values.to_vec();
        expected.remove(at);
        for (name, solve) in SOLUTIONS {
            let mut list = list_from(values);
            solve(node_at(&mut list, at));
            assert_eq!(list_to_vec(&list), expected, "{name}: mesto {at}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let mut list = list_from(&[4, 5, 1, 9]);
            solve(node_at(&mut list, 1));
            assert_eq!(list_to_vec(&list), [4, 1, 9], "{name}");
            let mut list = list_from(&[4, 5, 1, 9]);
            solve(node_at(&mut list, 2));
            assert_eq!(list_to_vec(&list), [4, 5, 9], "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[1, 2], 0);
        check(&[-1000, 0, 1000], 0);
        check(&[-1000, 0, 1000], 1);
    }

    /// Svako dozvoljeno mesto u listama do 60, i u najdužoj iz zadatka.
    #[test]
    fn every_position() {
        for n in (2..60).chain([1_000]) {
            let values: Vec<i32> = (0..n).map(|i| i * 2 - 1_000).collect();
            for at in 0..n as usize - 1 {
                check(&values, at);
            }
        }
    }

    /// Koja kutija nestaje: kod preseljenja sledeća, kod pomeranja poslednja.
    /// Data kutija u oba slučaja ostaje u listi, samo sa drugom vrednošću.
    #[test]
    fn which_box_disappears() {
        fn addresses(list: &List) -> Vec<*const ListNode> {
            std::iter::successors(list.as_deref(), |node| node.next.as_deref())
                .map(std::ptr::from_ref)
                .collect()
        }
        for (name, solve) in SOLUTIONS {
            let mut list = list_from(&[4, 5, 1, 9, 3]);
            let mut expected = addresses(&list);
            solve(node_at(&mut list, 1));
            expected.remove(if name == "copy_next" { 2 } else { 4 });
            assert_eq!(addresses(&list), expected, "{name}");
        }
    }

    /// Poslednji čvor je van zadatka: ne može da se obriše bez prethodnika.
    #[test]
    fn last_node_is_refused() {
        for (name, solve) in SOLUTIONS {
            let result = std::panic::catch_unwind(|| solve(&mut ListNode::new(7)));
            assert!(result.is_err(), "{name}");
        }
    }
}
