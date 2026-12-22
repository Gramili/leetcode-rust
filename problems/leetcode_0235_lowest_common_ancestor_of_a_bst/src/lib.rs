//! LeetCode 235: Lowest Common Ancestor of a Binary Search Tree.
//! https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/
//!
//! U binarnom stablu pretrage nađi najniži čvor ispod kog su i p i q. Čvor
//! se računa kao predak samom sebi. Čvorova je od 2 do 10⁵, vrednosti su od
//! -10⁹ do 10⁹ i sve su različite, p i q su različiti i oba su u stablu.

pub mod any_tree;
pub mod two_paths;
pub mod walk_down;

use leetcode_types::Tree;

pub type Solver = fn(Tree, Tree, Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("walk_down", walk_down::lowest_common_ancestor),
    ("two_paths", two_paths::lowest_common_ancestor),
    ("any_tree", any_tree::lowest_common_ancestor),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Svi čvorovi sa vrednošću, levo pa desno. Bez rekurzije, zbog lanca.
    fn nodes(tree: &Tree) -> Vec<Node> {
        let mut waiting: Vec<Node> = tree.iter().cloned().collect();
        let mut out = Vec::new();
        while let Some(node) = waiting.pop() {
            waiting.extend(node.borrow().right.clone());
            waiting.extend(node.borrow().left.clone());
            out.push(node);
        }
        out
    }

    /// Odgovor mora da bude baš taj čvor, a ne neki sa istom vrednošću.
    /// Proverava oba redosleda, i da niko ne zadrži vezu ka stablu.
    fn check(tree: &Tree, p: &Node, q: &Node, expected: &Node) {
        let owners = Rc::strong_count(expected);
        for (name, solve) in SOLUTIONS {
            for (p, q) in [(p, q), (q, p)] {
                let got = solve(tree.clone(), Some(p.clone()), Some(q.clone()));
                let got = got.expect("odgovor uvek postoji");
                let (a, b) = (p.borrow().val, q.borrow().val);
                assert!(Rc::ptr_eq(&got, expected), "{name}: p = {a}, q = {b}");
            }
            assert_eq!(Rc::strong_count(expected), owners, "{name}: višak veza");
        }
    }

    fn check_values(values: &[Option<i32>], p: i32, q: i32, expected: i32) {
        let tree = tree_from(values);
        let all = nodes(&tree);
        let find = |val| all.iter().find(|n| n.borrow().val == val).expect("čvor");
        check(&tree, find(p), find(q), find(expected));
        assert_eq!(tree_to_vec(&tree), values);
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        let wide = [
            s(6),
            s(2),
            s(8),
            s(0),
            s(4),
            s(7),
            s(9),
            None,
            None,
            s(3),
            s(5),
        ];
        check_values(&wide, 2, 8, 6);
        check_values(&wide, 2, 4, 2);
        check_values(&[s(2), s(1)], 2, 1, 2);
    }

    #[test]
    fn edges() {
        let s = Some;
        check_values(&[s(1), None, s(2)], 1, 2, 1);
        check_values(
            &[s(0), s(-1_000_000_000), s(1_000_000_000)],
            -1_000_000_000,
            1_000_000_000,
            0,
        );
    }

    /// Svaki par na nasumičnim stablima. Očekivano se računa bez poređenja
    /// po strani: od svih čvorova između p i q, uzima se najviši.
    #[test]
    fn every_pair_on_random_trees() {
        fn build(values: &[i32], next: &mut impl FnMut(usize) -> usize) -> Tree {
            if values.is_empty() {
                return None;
            }
            let middle = next(values.len());
            let mut node = TreeNode::new(values[middle]);
            node.left = build(&values[..middle], next);
            node.right = build(&values[middle + 1..], next);
            Some(Rc::new(RefCell::new(node)))
        }
        fn depths(tree: &Tree, depth: usize, out: &mut Vec<(Node, usize)>) {
            let Some(node) = tree else { return };
            depths(&node.borrow().left, depth + 1, out);
            out.push((node.clone(), depth));
            depths(&node.borrow().right, depth + 1, out);
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..300 {
            let mut value = -300;
            let values: Vec<i32> = (0..2 + next(16))
                .map(|_| {
                    value += 1 + next(50) as i32;
                    value
                })
                .collect();
            let tree = build(&values, &mut next);
            let mut sorted = Vec::new();
            depths(&tree, 0, &mut sorted);
            for i in 0..sorted.len() {
                for j in i + 1..sorted.len() {
                    let between = sorted[i..=j].iter().min_by_key(|(_, depth)| depth);
                    let (expected, _) = between.expect("bar p i q");
                    check(&tree, &sorted[i].0, &sorted[j].0, expected);
                }
            }
        }
    }

    /// 10⁵ nivoa je najdublje što zadatak dozvoljava. Samo `any_tree` (i
    /// oslobađanje stabla) je rekurzivno, pa treba nit sa više steka.
    #[test]
    fn largest_chain() {
        fn run() {
            let n = 100_000;
            let tree = (0..n).rev().fold(None, |below, val| {
                let mut node = TreeNode::new(val);
                node.right = below;
                Some(Rc::new(RefCell::new(node)))
            });
            let all = nodes(&tree);
            for (p, q) in [(0, 99_999), (99_998, 99_999), (50_000, 70_000)] {
                check(&tree, &all[p], &all[q], &all[p]);
            }
        }
        let big = std::thread::Builder::new().stack_size(512 << 20);
        big.spawn(run).expect("nit").join().expect("provera");
    }
}
