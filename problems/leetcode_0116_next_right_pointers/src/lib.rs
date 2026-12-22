//! LeetCode 116: Populating Next Right Pointers in Each Node.
//! https://leetcode.com/problems/populating-next-right-pointers-in-each-node/
//!
//! Savršeno stablo: svaki čvor dobija vezu ka desnom susedu na istom nivou.
//! Čvorova ima od 0 do 2¹² − 1.

pub mod from_parent;
pub mod level_above;
pub mod queue;
pub mod seam;

use leetcode_types::Linked;

pub type Solver = fn(Linked) -> Linked;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("queue", queue::connect),
    ("seam", seam::connect),
    ("from_parent", from_parent::connect),
    ("level_above", level_above::connect),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{Node, linked_from, linked_levels};
    use std::cell::RefCell;
    use std::rc::{Rc, Weak};

    /// Savršeno stablo je isto što i zapis po nivoima isečen na 1, 2, 4...
    fn levels_of(values: &[i32]) -> Vec<Vec<i32>> {
        let mut out = Vec::new();
        let mut rest = values;
        while !rest.is_empty() {
            let (level, below) = rest.split_at(1 << out.len());
            out.push(level.to_vec());
            rest = below;
        }
        out
    }

    /// Svi čvorovi, bez oslanjanja na `next`.
    fn all(root: &Linked) -> Vec<Rc<RefCell<Node>>> {
        let mut out: Vec<_> = root.iter().cloned().collect();
        let mut i = 0;
        while i < out.len() {
            let (left, right) = (out[i].borrow().left.clone(), out[i].borrow().right.clone());
            out.extend(left.into_iter().chain(right));
            i += 1;
        }
        out
    }

    fn check(values: &[i32]) {
        let expected = levels_of(values);
        let spots: Vec<Option<i32>> = values.iter().copied().map(Some).collect();
        for (name, solve) in SOLUTIONS {
            let before = linked_from(&spots);
            let nodes = all(&before);
            let root = solve(before);
            assert_eq!(linked_levels(&root), expected, "{name}");
            // Oblik i vrednosti su ostali, a veza ima tačno koliko treba.
            let after = all(&root);
            assert!(after.len() == nodes.len(), "{name}: promenjen oblik");
            assert!(
                after.iter().zip(&nodes).all(|(a, b)| Rc::ptr_eq(a, b)),
                "{name}"
            );
            assert!(
                after.iter().zip(values).all(|(a, v)| a.borrow().val == *v),
                "{name}"
            );
            let links = after.iter().filter(|n| n.borrow().next.is_some()).count();
            assert_eq!(links, values.len() - expected.len(), "{name}");
            // Veze idu samo udesno, pa krugova nema i sve se oslobodi.
            let weak: Vec<Weak<_>> = nodes.iter().map(Rc::downgrade).collect();
            drop((after, nodes, root));
            assert!(
                weak.iter().all(|w| w.upgrade().is_none()),
                "{name}: ostao je čvor"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4, 5, 6, 7]);
        check(&[]);
    }

    #[test]
    fn small_and_equal() {
        check(&[5]);
        check(&[1, 1, 1]);
        check(&[-1_000, 1_000, -1_000]);
        check(&[7; 31]);
    }

    /// Sve dozvoljene veličine, do 2¹² − 1 = 4.095 čvorova.
    #[test]
    fn every_size() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for depth in 0..=12 {
            let values: Vec<i32> = (0..(1 << depth) - 1)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    ((state >> 20) % 2_001) as i32 - 1_000
                })
                .collect();
            check(&values);
        }
    }

    /// Ko zadrži prvi list, zadržao je ceo poslednji nivo. Kad ga pusti,
    /// 2.048 čvorova se oslobađa jedan iz drugog.
    #[test]
    fn first_leaf_keeps_its_level() {
        let spots: Vec<Option<i32>> = (0..4_095).map(Some).collect();
        for (_, solve) in SOLUTIONS {
            let root = solve(linked_from(&spots));
            let nodes = all(&root);
            let (first, last) = (nodes[2_047].clone(), Rc::downgrade(&nodes[4_094]));
            drop((nodes, root));
            assert!(last.upgrade().is_some());
            drop(first);
            assert!(last.upgrade().is_none());
        }
    }
}
