//! LeetCode 270: Closest Binary Search Tree Value.
//! https://leetcode.com/problems/closest-binary-search-tree-value/
//!
//! U binarnom stablu pretrage nađi vrednost najbližu cilju. Kad su dve
//! jednako blizu, vraća se manja. Čvorova je od 1 do 10⁴, vrednosti su od 0
//! do 10⁹ i sve su različite, a cilj je realan broj od -10⁹ do 10⁹.

pub mod descend;
pub mod stop_after;
pub mod whole_tree;

use leetcode_types::Tree;

pub type Solver = fn(Tree, f64) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("whole_tree", whole_tree::closest_value),
    ("stop_after", stop_after::closest_value),
    ("descend", descend::closest_value),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    fn check(tree: &Tree, target: f64, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(tree.clone(), target);
            assert_eq!(got, expected, "{name}: cilj {target}");
        }
        // Niko ne sme da zadrži vezu ka stablu.
        assert_eq!(Rc::strong_count(tree.as_ref().expect("koren")), 1);
    }

    fn check_values(values: &[Option<i32>], target: f64, expected: i32) {
        let tree = tree_from(values);
        check(&tree, target, expected);
        assert_eq!(tree_to_vec(&tree), values);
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
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 3.714286, 4);
        check_values(&[s(1)], 4.428571, 1);
    }

    /// Dve vrednosti jednako blizu: manja je jednom gore, jednom dole.
    #[test]
    fn ties_give_the_smaller() {
        let s = Some;
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 3.5, 3);
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 4.5, 4);
        check_values(&[s(10), None, s(20)], 15.0, 10);
        check_values(&[s(20), s(10)], 15.0, 10);
    }

    #[test]
    fn borders() {
        let s = Some;
        let tree = [s(500_000_000), s(0), s(1_000_000_000)];
        check_values(&tree, -1e9, 0);
        check_values(&tree, 1e9, 1_000_000_000);
        check_values(&tree, 250_000_000.0, 0);
        check_values(&tree, 250_000_000.000_001, 500_000_000);
        check_values(&tree, 500_000_000.0, 500_000_000);
        // Početni primer sa stranice: odgovor je koren, daleko od dna.
        let page = [
            s(50),
            s(20),
            s(80),
            s(10),
            s(30),
            s(60),
            s(90),
            None,
            None,
            None,
            s(40),
        ];
        check_values(&page, 45.0, 40);
        check_values(&page, 54.0, 50);
    }

    /// Cilj na svakoj vrednosti, na svakoj sredini i pored nje. Očekivano se
    /// računa celim brojevima: cilj je mesto na četiri puta gušćoj skali.
    #[test]
    fn every_place_on_random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..200 {
            let mut value = -1;
            let step = 1 + next(6);
            let values: Vec<i32> = (0..1 + next(20))
                .map(|_| {
                    value += 1 + next(step) as i32;
                    value
                })
                .collect();
            let tree = build(&values, &mut next);
            for quarter in -8..=4 * value + 8 {
                let key = |v: &&i32| ((4 * **v - quarter).abs(), **v);
                let expected = values.iter().min_by_key(key).expect("bar jedna");
                check(&tree, f64::from(quarter) / 4.0, *expected);
            }
        }
    }

    /// Najdublje stablo koje zadatak dozvoljava, na obe strane. Oslobađanje
    /// takvog stabla je rekurzivno, i bez optimizacije ne staje u nit testa,
    /// koja ima 2 MB. Sva tri rešenja bi u nju stala.
    #[test]
    fn largest_chains() {
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(chains).expect("nit").join().expect("provera");
    }

    fn chains() {
        for to_right in [true, false] {
            let mut tree: Tree = None;
            for i in 0..10_000 {
                let val = if to_right { 9_999 - i } else { i } * 100_000;
                let mut node = TreeNode::new(val);
                let side = if to_right {
                    &mut node.right
                } else {
                    &mut node.left
                };
                *side = tree.take();
                tree = Some(Rc::new(RefCell::new(node)));
            }
            check(&tree, 1e9, 999_900_000);
            check(&tree, -5.0, 0);
            check(&tree, 499_950_000.0, 499_900_000);
        }
    }
}
