//! LeetCode 114: Flatten Binary Tree to Linked List.
//! https://leetcode.com/problems/flatten-binary-tree-to-linked-list/
//!
//! Preveži stablo na mestu u listu: desne veze idu redom preorder, a leve su
//! prazne. Čvorova ima od 0 do 2.000.

pub mod collect_nodes;
pub mod from_the_end;
pub mod splice;
pub mod stack;

use leetcode_types::Tree;

pub type Solver = fn(&mut Tree);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("collect_nodes", collect_nodes::flatten),
    ("stack", stack::flatten),
    ("from_the_end", from_the_end::flatten),
    ("splice", splice::flatten),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Sami čvorovi redom preorder, bez rekurzije.
    fn preorder(tree: &Tree) -> Vec<Node> {
        let mut out = Vec::new();
        let mut stack: Vec<Node> = tree.iter().cloned().collect();
        while let Some(node) = stack.pop() {
            stack.extend(node.borrow().right.clone());
            stack.extend(node.borrow().left.clone());
            out.push(node);
        }
        out
    }

    /// `make` svaki put pravi isto stablo, jer ga rešenje menja.
    fn check(make: impl Fn() -> Tree) -> Vec<i32> {
        let mut values = Vec::new();
        for (name, solve) in SOLUTIONS {
            let mut tree = make();
            let before = preorder(&tree);
            values = before.iter().map(|node| node.borrow().val).collect();
            solve(&mut tree);

            let mut current = tree.clone();
            for (i, node) in before.iter().enumerate() {
                // Isti čvor, a ne samo ista vrednost.
                let now = current.expect("lista je kraća od stabla");
                assert!(Rc::ptr_eq(&now, node), "{name}: mesto {i}, {values:?}");
                let now = now.borrow();
                assert_eq!(now.val, values[i], "{name}: promenjena vrednost");
                assert!(now.left.is_none(), "{name}: ostala je leva veza");
                current = now.right.clone();
            }
            assert!(current.is_none(), "{name}: lista je duža od stabla");
            // Svaki čvor drže još samo lista, ili koren, i spisak `before`.
            let owners = before.iter().all(|node| Rc::strong_count(node) == 2);
            assert!(owners, "{name}: ostao je dodatni vlasnik");
        }
        values
    }

    fn node(val: i32, left: Tree, right: Tree) -> Tree {
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    #[test]
    fn leetcode_examples() {
        let values = [1, 2, 5, 3, 4, 0, 6].map(|x| (x > 0).then_some(x));
        assert_eq!(check(|| tree_from(&values)), [1, 2, 3, 4, 5, 6]);
        assert_eq!(check(|| None), []);
        assert_eq!(check(|| tree_from(&[Some(0)])), [0]);
    }

    #[test]
    fn shapes() {
        // Poslednji čvor levog podstabla nije njegov najdublji čvor.
        let values = [1, 2, 6, 3, 5, 7, 0, 0, 4].map(|x| (x > 0).then_some(x));
        assert_eq!(check(|| tree_from(&values)), [1, 2, 3, 4, 5, 6, 7]);
        // Samo levo, samo desno, i vrednosti koje se ponavljaju.
        assert_eq!(
            check(|| tree_from(&[Some(1), Some(2), None, Some(3)])),
            [1, 2, 3]
        );
        assert_eq!(
            check(|| tree_from(&[Some(1), None, Some(1), None, Some(1)])),
            [1, 1, 1]
        );
        assert_eq!(
            check(|| tree_from(&[Some(-100), None, Some(100)])),
            [-100, 100]
        );
    }

    /// Najdublja dozvoljena stabla: levo, desno i naizmenično.
    #[test]
    fn deepest_chains() {
        let expected: Vec<i32> = (0..2_000).map(|x| x % 201 - 100).collect();
        for side in [|_| true, |_| false, |x| x % 2 == 0] {
            let make = || {
                (0..2_000).rev().fold(None, |below, x: i32| {
                    let val = x % 201 - 100;
                    if side(x) {
                        node(val, below, None)
                    } else {
                        node(val, None, below)
                    }
                })
            };
            assert_eq!(check(make), expected);
        }
    }

    #[test]
    fn random_trees() {
        fn next(state: &mut u64, limit: usize) -> usize {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            ((*state >> 20) % limit as u64) as usize
        }
        fn grow(n: usize, state: &mut u64) -> Tree {
            if n == 0 {
                return None;
            }
            let left = next(state, n);
            let val = next(state, 201) as i32 - 100;
            node(val, grow(left, state), grow(n - 1 - left, state))
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for round in 0..2_000 {
            let n = if round < 20 {
                2_000
            } else {
                next(&mut state, 25)
            };
            let seed = state;
            assert_eq!(check(|| grow(n, &mut seed.clone())).len(), n);
        }
    }
}
