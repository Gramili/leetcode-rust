//! LeetCode 145: Binary Tree Postorder Traversal.
//! https://leetcode.com/problems/binary-tree-postorder-traversal/
//!
//! Vrati vrednosti binarnog stabla redom: levo podstablo, desno podstablo, čvor.

pub mod flagged_stack;
pub mod morris;
pub mod recursive;
pub mod reversed_preorder;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("recursive", recursive::postorder_traversal),
    ("reversed_preorder", reversed_preorder::postorder_traversal),
    ("flagged_stack", flagged_stack::postorder_traversal),
    ("morris", morris::postorder_traversal),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja daju očekivan redosled i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: &[i32]) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    fn leaf(val: i32) -> Tree {
        Some(Rc::new(RefCell::new(TreeNode::new(val))))
    }

    #[test]
    fn leetcode_examples() {
        check(&tree_from(&[Some(1), None, Some(2), Some(3)]), &[3, 2, 1]);
        let values = [1, 2, 3, 4, 5, -1, 8, -1, -1, 6, 7, 9].map(|x| (x > 0).then_some(x));
        check(&tree_from(&values), &[4, 6, 7, 5, 2, 9, 8, 3, 1]);
        check(&None, &[]);
        check(&leaf(1), &[1]);
    }

    #[test]
    fn equal_values() {
        // Nit se prepoznaje po adresi, a ne po vrednosti.
        check(&tree_from(&[Some(5); 7]), &[5; 7]);
    }

    /// Nasumično stablo zajedno sa očekivanim redosledom: koren dobija
    /// poslednju vrednost, levo podstablo prvih nekoliko, a desno ostatak.
    fn build(values: &[i32], next: &mut impl FnMut(usize) -> usize) -> Tree {
        let (&last, rest) = values.split_last()?;
        let left = next(values.len());
        let mut node = TreeNode::new(last);
        node.left = build(&rest[..left], next);
        node.right = build(&rest[left..], next);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            let n = if round < 10 { 100 } else { next(20) };
            let values: Vec<i32> = (0..n).map(|_| next(201) as i32 - 100).collect();
            check(&build(&values, &mut next), &values);
        }
    }

    #[test]
    fn chains() {
        // Najdublje stablo koje zadatak dozvoljava, na obe strane.
        let values: Vec<i32> = (0..100).collect();
        check(&build(&values, &mut |limit| limit - 1), &values);
        check(&build(&values, &mut |_| 0), &values);
    }
}
