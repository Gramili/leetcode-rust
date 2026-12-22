//! LeetCode 285: Inorder Successor in BST.
//! https://leetcode.com/problems/inorder-successor-in-bst/
//!
//! Dato je binarno stablo pretrage i jedan njegov čvor p. Vrati čvor sa
//! najmanjom vrednošću većom od p, ili `None` ako takvog nema. Čvorova je
//! od 1 do 10⁴, vrednosti su od -10⁵ do 10⁵ i sve su različite.

pub mod descend;
pub mod in_order;
pub mod two_cases;

use leetcode_types::Tree;

pub type Solver = fn(Tree, Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("in_order", in_order::inorder_successor),
    ("descend", descend::inorder_successor),
    ("two_cases", two_cases::inorder_successor),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Prost oblik: svi čvorovi po redu, u nizu.
    fn in_line(tree: &Tree) -> Vec<Node> {
        let (mut out, mut stack, mut spot) = (Vec::new(), Vec::new(), tree.clone());
        loop {
            while let Some(node) = spot {
                spot = node.borrow().left.clone();
                stack.push(node);
            }
            let Some(node) = stack.pop() else {
                return out;
            };
            spot = node.borrow().right.clone();
            out.push(node);
        }
    }

    /// Svaki čvor stabla kao p. Odgovor mora da bude baš taj čvor, a ne
    /// neki drugi sa istom vrednošću.
    fn check_all(tree: &Tree) {
        let before = tree_to_vec(tree);
        let line = in_line(tree);
        for (i, p) in line.iter().enumerate() {
            for (name, solve) in SOLUTIONS {
                let got = solve(tree.clone(), Some(p.clone()));
                match (&got, line.get(i + 1)) {
                    (None, None) => {}
                    (Some(a), Some(b)) if Rc::ptr_eq(a, b) => {}
                    _ => panic!("{name}: {before:?}, p = {}", p.borrow().val),
                }
            }
        }
        assert_eq!(tree_to_vec(tree), before);
        drop(line);
        if let Some(root) = tree {
            assert_eq!(Rc::strong_count(root), 1, "ostao je vlasnik");
        }
    }

    fn answers(values: &[Option<i32>], p: i32) -> [Option<i32>; 3] {
        let tree = tree_from(values);
        let line = in_line(&tree);
        let p = line.into_iter().find(|node| node.borrow().val == p);
        SOLUTIONS.map(|(_, solve)| solve(tree.clone(), p.clone()).map(|node| node.borrow().val))
    }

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

    #[test]
    fn leetcode_examples() {
        let s = Some;
        assert_eq!(answers(&[s(2), s(1), s(3)], 1), [s(2); 3]);
        let second = [s(5), s(3), s(6), s(2), s(4), None, None, s(1)];
        assert_eq!(answers(&second, 6), [None; 3]);
        assert_eq!(answers(&second, 4), [s(5); 3]);
    }

    #[test]
    fn borders() {
        let s = Some;
        assert_eq!(answers(&[s(0)], 0), [None; 3]);
        let wide = [s(0), s(-100_000), s(100_000)];
        assert_eq!(answers(&wide, -100_000), [s(0); 3]);
        assert_eq!(answers(&wide, 0), [s(100_000); 3]);
        assert_eq!(answers(&wide, 100_000), [None; 3]);
        // Bez stabla ili bez čvora nema ni odgovora.
        for (_, solve) in SOLUTIONS {
            assert!(solve(None, None).is_none());
        }
    }

    #[test]
    fn every_node_of_random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..3_000 {
            let mut value = -40;
            let values: Vec<i32> = (0..1 + next(24))
                .map(|_| {
                    value += 1 + next(5) as i32;
                    value
                })
                .collect();
            check_all(&build(&values, &mut next));
        }
    }

    /// Najdublje stablo koje zadatak dozvoljava. Nijedno rešenje nije
    /// rekurzivno, ali oslobađanje stabla jeste, pa test radi u većoj niti.
    #[test]
    fn largest_chains() {
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(chains).expect("nit").join().expect("provera");
    }

    fn chains() {
        for to_right in [true, false] {
            let mut tree: Tree = None;
            for i in 0..10_000 {
                let mut node = TreeNode::new(if to_right { 9_999 - i } else { i });
                let side = if to_right {
                    &mut node.right
                } else {
                    &mut node.left
                };
                *side = tree.take();
                tree = Some(Rc::new(RefCell::new(node)));
            }
            let line = in_line(&tree);
            for i in [0, 1, 4_999, 9_998, 9_999] {
                for (name, solve) in SOLUTIONS {
                    let got = solve(tree.clone(), Some(line[i].clone()));
                    let got = got.map(|node| node.borrow().val);
                    let expected = (i < 9_999).then_some(i as i32 + 1);
                    assert_eq!(got, expected, "{name}, p = {i}");
                }
            }
        }
    }
}
