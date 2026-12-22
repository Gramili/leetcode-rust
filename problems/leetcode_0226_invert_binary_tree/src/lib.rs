//! LeetCode 226: Invert Binary Tree.
//! https://leetcode.com/problems/invert-binary-tree/
//!
//! Okreni binarno stablo kao u ogledalu i vrati njegov koren. Čvorova je
//! od 0 do 100, a vrednosti su od −100 do 100.

pub mod mirrored_copy;
pub mod swap_recursive;
pub mod swap_stack;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("swap_recursive", swap_recursive::invert_tree),
    ("swap_stack", swap_stack::invert_tree),
    ("mirrored_copy", mirrored_copy::invert_tree),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Nivoi sleva nadesno, sa praznim mestima. Odraz je isti spisak u kom
    /// je svaki nivo pročitan zdesna, pa provera ne zna ni za jedno rešenje.
    fn levels(tree: &Tree) -> Vec<Vec<Option<i32>>> {
        let mut out = Vec::new();
        let mut row = vec![tree.clone()];
        while row.iter().any(Option::is_some) {
            let values = row.iter().map(|n| n.as_ref().map(|n| n.borrow().val));
            out.push(values.collect());
            // Prazno mesto nema dece, ni u stablu ni u odrazu.
            row = row
                .iter()
                .flatten()
                .flat_map(|n| [n.borrow().left.clone(), n.borrow().right.clone()])
                .collect();
        }
        out
    }

    fn check(make: impl Fn() -> Tree) {
        let before = tree_to_vec(&make());
        let mut expected = levels(&make());
        expected.iter_mut().for_each(|row| row.reverse());
        for (name, solve) in SOLUTIONS {
            let tree = make();
            let result = solve(tree.clone());
            assert_eq!(levels(&result), expected, "{name}: {before:?}");
            // Dva odraza se ponište.
            assert_eq!(tree_to_vec(&solve(result.clone())), before, "{name}");
            if let (Some(tree), Some(result)) = (&tree, &result) {
                let copied = name == "mirrored_copy";
                assert_eq!(!Rc::ptr_eq(tree, result), copied, "{name}: čiji je koren");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        type Values<'a> = &'a [Option<i32>];
        let cases: [(Values, Values); 3] = [
            (
                &[s(4), s(2), s(7), s(1), s(3), s(6), s(9)],
                &[s(4), s(7), s(2), s(9), s(6), s(3), s(1)],
            ),
            (&[s(2), s(1), s(3)], &[s(2), s(3), s(1)]),
            (&[], &[]),
        ];
        for (values, expected) in cases {
            for (name, solve) in SOLUTIONS {
                assert_eq!(tree_to_vec(&solve(tree_from(values))), expected, "{name}");
            }
            check(|| tree_from(values));
        }
    }

    #[test]
    fn missing_children_change_sides() {
        let s = Some;
        check(|| tree_from(&[s(1), s(2)]));
        check(|| tree_from(&[s(1), None, s(2), s(3)]));
        // Početni primer sa stranice.
        let start = [s(4), s(2), s(7), s(1), None, s(6), s(9), None, s(3)];
        check(|| tree_from(&start));
        // Simetrično po obliku i vrednostima: odraz je isti takav.
        check(|| tree_from(&[s(1), s(2), s(2), s(3), None, None, s(3)]));
        check(|| tree_from(&[s(-100)]));
    }

    /// Zamka sa stranice: zamena između dva silaska, uz ponovno čitanje
    /// veza. Desno posle zamene je ono što je već obrađeno.
    #[test]
    fn swap_between_the_descents_is_wrong() {
        fn wrong(node: &Tree) {
            let Some(node) = node else { return };
            let node = &mut *node.borrow_mut();
            wrong(&node.left);
            std::mem::swap(&mut node.left, &mut node.right);
            wrong(&node.right);
        }
        let s = Some;
        let tree = tree_from(&[s(4), s(2), s(7), s(1), s(3), s(6), s(9)]);
        wrong(&tree);
        // 1 i 3 su zamenjeni dvaput, a 6 i 9 nijednom.
        let got = [s(4), s(7), s(2), s(6), s(9), s(1), s(3)];
        assert_eq!(tree_to_vec(&tree), got);
    }

    #[test]
    fn chains() {
        // 100 je najviše po zadatku; 2.000 je rezerva.
        for n in [100, 2_000] {
            for to_left in [true, false] {
                check(|| {
                    (0..n).rev().fold(None, |below, val| {
                        let mut node = TreeNode::new(val);
                        if to_left {
                            node.left = below;
                        } else {
                            node.right = below;
                        }
                        Some(Rc::new(RefCell::new(node)))
                    })
                });
            }
        }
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
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..2_000 {
            let n = next(101);
            let values = tree_to_vec(&grow(n, &mut next));
            check(|| tree_from(&values));
        }
    }
}
