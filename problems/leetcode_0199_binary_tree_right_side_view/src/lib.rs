//! LeetCode 199: Binary Tree Right Side View.
//! https://leetcode.com/problems/binary-tree-right-side-view/
//!
//! Stoji se desno od binarnog stabla. Vrati vrednosti čvorova koji se
//! odatle vide, od vrha ka dnu: po jedan za svaki nivo. Čvorova je od 0 do
//! 100, vrednosti su od −100 do 100 i smeju da se ponavljaju.

pub mod levels;
pub mod merge_views;
pub mod right_first;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("levels", levels::right_side_view),
    ("right_first", right_first::right_side_view),
    ("merge_views", merge_views::right_side_view),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    const NULL: Option<i32> = None;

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

    fn check_values(values: &[Option<i32>], expected: &[i32]) {
        check(&tree_from(values), expected);
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check_values(&[s(1), s(2), s(3), NULL, s(5), NULL, s(4)], &[1, 3, 4]);
        check_values(
            &[s(1), s(2), s(3), s(4), NULL, NULL, NULL, s(5)],
            &[1, 3, 4, 5],
        );
        check_values(&[s(1), NULL, s(3)], &[1, 3]);
        check_values(&[], &[]);
    }

    #[test]
    fn left_side_is_deeper() {
        let s = Some;
        // Početni primer sa stranice: samo desnim granama se stigne do 6.
        let mut values = vec![s(1), s(2), s(3), s(4), s(5), NULL, s(6)];
        values.extend([s(9), NULL, s(7), NULL, NULL, NULL, NULL, NULL, s(8)]);
        check_values(&values, &[1, 3, 6, 7, 8]);
        // Jednake vrednosti na raznim nivoima se sve vraćaju.
        check_values(&[s(5), s(5), NULL, s(5)], &[5, 5, 5]);
        // Najdesniji na nivou je levo dete.
        check_values(&[s(1), s(2), s(3), NULL, s(4), s(-100)], &[1, 3, -100]);
        check_values(&[s(100)], &[100]);
    }

    #[test]
    fn deepest_chains() {
        // 100 čvorova je najviše što zadatak dozvoljava; 2.000 je rezerva.
        for n in [100, 2_000] {
            for to_left in [true, false] {
                let tree = (0..n).rev().fold(None, |below, val| {
                    let mut node = TreeNode::new(val);
                    if to_left {
                        node.left = below;
                    } else {
                        node.right = below;
                    }
                    Some(Rc::new(RefCell::new(node)))
                });
                check(&tree, &(0..n).collect::<Vec<_>>());
            }
        }
    }

    /// Nasumičan oblik. Uz stablo se, redom kolona sleva nadesno, beleže
    /// dubina i vrednost svakog čvora.
    fn grow(
        n: usize,
        depth: usize,
        next: &mut impl FnMut(usize) -> usize,
        seen: &mut Vec<(usize, i32)>,
    ) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(201) as i32 - 100);
        node.left = grow(left, depth + 1, next, seen);
        seen.push((depth, node.val));
        node.right = grow(n - 1 - left, depth + 1, next, seen);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn random_against_columns() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..3_000 {
            let mut seen = Vec::new();
            let n = next(101);
            let tree = grow(n, 0, &mut next, &mut seen);
            // Poslednji po kolonama na svakom nivou, bez ijednog rešenja.
            let deepest = seen.iter().map(|s| s.0 + 1).max().unwrap_or(0);
            let expected: Vec<i32> = (0..deepest)
                .map(|d| seen.iter().rfind(|s| s.0 == d).expect("nivo").1)
                .collect();
            check(&tree, &expected);
        }
    }
}
