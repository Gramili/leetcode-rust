//! LeetCode 257: Binary Tree Paths.
//! https://leetcode.com/problems/binary-tree-paths/
//!
//! Svi putevi od korena do lista, svaki kao tekst oblika "1->2->5". Stablo
//! ima od 1 do 100 čvorova, a vrednosti su od -100 do 100.

pub mod join_values;
pub mod shared_text;
pub mod text_copies;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("text_copies", text_copies::binary_tree_paths),
    ("join_values", join_values::binary_tree_paths),
    ("shared_text", shared_text::binary_tree_paths),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja daju iste puteve sleva nadesno i ne diraju stablo.
    fn check(tree: &Tree, expected: &[String]) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    fn check_values(values: &[Option<i32>], expected: &[&str]) {
        let expected: Vec<String> = expected.iter().map(|s| s.to_string()).collect();
        check(&tree_from(values), &expected);
    }

    /// Uzor, bez zajedničkog teksta i bez silaska: svaki čvor vrati puteve
    /// svoje dece, a sebe dopiše ispred svakog.
    fn from_children(tree: &Tree) -> Vec<String> {
        let Some(node) = tree else { return Vec::new() };
        let node = node.borrow();
        let below = [from_children(&node.left), from_children(&node.right)].concat();
        if below.is_empty() {
            return vec![format!("{}", node.val)];
        }
        let add = |path: &String| format!("{}->{path}", node.val);
        below.iter().map(add).collect()
    }

    fn grow(n: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(201) as i32 - 100);
        node.left = grow(left, next);
        node.right = grow(n - 1 - left, next);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn leetcode_examples() {
        check_values(
            &[Some(1), Some(2), Some(3), None, Some(5)],
            &["1->2->5", "1->3"],
        );
        check_values(&[Some(1)], &["1"]);
    }

    #[test]
    fn small_cases() {
        check(&None, &[]);
        // Minus stoji odmah iza strelice, i broji se u dužinu.
        check_values(&[Some(-1), Some(-100), Some(7)], &["-1->-100", "-1->7"]);
        // Čvor sa jednim detetom nije list.
        check_values(&[Some(1), None, Some(2)], &["1->2"]);
        // Isti putevi su dva odgovora.
        check_values(&[Some(0); 3], &["0->0", "0->0"]);
        // Posle dugačkog levog puta tekst mora da se skrati do korena.
        check_values(
            &[
                Some(5),
                Some(100),
                Some(8),
                Some(-20),
                None,
                None,
                None,
                Some(3),
            ],
            &["5->100->-20->3", "5->8"],
        );
    }

    /// Najduži tekst: lanac od 100 čvorova, svaki sa četiri znaka.
    #[test]
    fn largest_allowed() {
        for right in [false, true] {
            let tree = (0..100).fold(None, |child, _| {
                let mut node = TreeNode::new(-100);
                *(if right {
                    &mut node.right
                } else {
                    &mut node.left
                }) = child;
                Some(Rc::new(RefCell::new(node)))
            });
            let path = vec!["-100"; 100].join("->");
            assert_eq!(path.len(), 598);
            check(&tree, &[path]);
        }
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            let n = if round < 100 { 100 } else { 1 + next(25) };
            let tree = grow(n, &mut next);
            check(&tree, &from_children(&tree));
        }
    }
}
