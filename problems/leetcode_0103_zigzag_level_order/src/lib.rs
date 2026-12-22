//! LeetCode 103: Binary Tree Zigzag Level Order Traversal.
//! https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/
//!
//! Vrati vrednosti binarnog stabla po nivoima, od korena naniže: prvi nivo
//! sleva nadesno, drugi zdesna nalevo, i tako naizmenično. Čvorova ima od 0
//! do 2.000.

pub mod both_ends;
pub mod by_index;
pub mod reverse_after;
pub mod two_stacks;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("reverse_after", reverse_after::zigzag_level_order),
    ("both_ends", both_ends::zigzag_level_order),
    ("by_index", by_index::zigzag_level_order),
    ("two_stacks", two_stacks::zigzag_level_order),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja daju očekivan rezultat i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: &[Vec<i32>]) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Očekivan rezultat za zapis po nivoima, bez ijednog čvora: prazna mesta
    /// se broje, jer ona određuju dokle ide sledeći nivo.
    fn levels_of(values: &[Option<i32>]) -> Vec<Vec<i32>> {
        let (mut out, mut rest, mut spots) = (Vec::new(), values, 1);
        while !rest.is_empty() {
            let (now, later) = rest.split_at(spots.min(rest.len()));
            let level: Vec<i32> = now.iter().flatten().copied().collect();
            if level.is_empty() {
                break;
            }
            spots = 2 * level.len();
            out.push(level);
            rest = later;
        }
        for (depth, level) in out.iter_mut().enumerate() {
            if depth % 2 == 1 {
                level.reverse();
            }
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        let values = [3, 9, 20, -1, -1, 15, 7].map(|x| (x > 0).then_some(x));
        check(&tree_from(&values), &[vec![3], vec![20, 9], vec![15, 7]]);
        check(&tree_from(&[Some(1)]), &[vec![1]]);
        check(&None, &[]);
    }

    /// Susedi na nivou imaju različite roditelje, pa i mesta bez dece.
    #[test]
    fn cousins_and_gaps() {
        let values = [5, 3, 8, 1, -1, 6, 9, -1, 2, -1, -1, 4].map(|x| (x > 0).then_some(x));
        check(
            &tree_from(&values),
            &[vec![5], vec![8, 3], vec![1, 6, 9], vec![4, 2]],
        );
        check(
            &tree_from(&[Some(1), None, Some(1), None, Some(1)]),
            &[vec![1], vec![1], vec![1]],
        );
    }

    fn node(val: i32, left: Tree, right: Tree) -> Tree {
        let node = TreeNode { val, left, right };
        Some(Rc::new(RefCell::new(node)))
    }

    /// Najdublje stablo koje zadatak dozvoljava: levo, desno i naizmenično.
    #[test]
    fn deepest_chains() {
        let expected: Vec<Vec<i32>> = (0..2_000).map(|x| vec![x % 100]).collect();
        for side in [|_| true, |_| false, |x| x % 2 == 0] {
            let tree = (0..2_000).rev().fold(None, |below, x: i32| {
                if side(x) {
                    node(x % 100, below, None)
                } else {
                    node(x % 100, None, below)
                }
            });
            check(&tree, &expected);
        }
    }

    /// Najšire: potpuno stablo od 2.000 čvorova.
    #[test]
    fn widest_tree() {
        let values: Vec<Option<i32>> = (0..2_000).map(|x| Some(x % 201 - 100)).collect();
        check(&tree_from(&values), &levels_of(&values));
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
        fn grow(n: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
            if n == 0 {
                return None;
            }
            let left = next(n);
            let val = next(201) as i32 - 100;
            node(val, grow(left, next), grow(n - 1 - left, next))
        }
        for round in 0..3_000 {
            let n = if round < 10 { 2_000 } else { next(25) };
            let tree = grow(n, &mut next);
            check(&tree, &levels_of(&tree_to_vec(&tree)));
        }
    }
}
