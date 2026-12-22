//! LeetCode 272: Closest Binary Search Tree Value II.
//! https://leetcode.com/problems/closest-binary-search-tree-value-ii/
//!
//! U binarnom stablu pretrage nađi k vrednosti najbližih cilju, bilo kojim
//! redom. Čvorova je od 1 do 10⁴, k je od 1 do broja čvorova, vrednosti su
//! od 0 do 10⁹, a cilj od -10⁹ do 10⁹. Zadatak garantuje da je skup od k
//! najbližih jedinstven.

pub mod sort_all;
pub mod two_stacks;
pub mod window;

use leetcode_types::Tree;

pub type Solver = fn(Tree, f64, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("sort_all", sort_all::closest_k_values),
    ("window", window::closest_k_values),
    ("two_stacks", two_stacks::closest_k_values),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// `expected` je uređen; redosled u odgovoru nije propisan.
    fn check(tree: &Tree, target: f64, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let k = expected.len() as i32;
            let mut got = solve(tree.clone(), target, k);
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: cilj {target}, k {k}");
        }
        // Niko ne sme da zadrži vezu ka stablu.
        assert_eq!(Rc::strong_count(tree.as_ref().expect("koren")), 1);
    }

    fn check_values(values: &[Option<i32>], target: f64, expected: &[i32]) {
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
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 3.714286, &[3, 4]);
        check_values(&[s(1)], 0.0, &[1]);
    }

    #[test]
    fn borders() {
        let s = Some;
        let tree = [s(500_000_000), s(0), s(1_000_000_000)];
        check_values(&tree, -1e9, &[0]);
        check_values(&tree, -1e9, &[0, 500_000_000]);
        check_values(&tree, 1e9, &[500_000_000, 1_000_000_000]);
        check_values(&tree, 1e9, &[0, 500_000_000, 1_000_000_000]);
        // Jednako daleko, ali obe ulaze, pa je skup ipak jedinstven.
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 3.5, &[3, 4]);
        // Sve sa iste strane cilja.
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 4.9, &[3, 4, 5]);
        check_values(&[s(4), s(2), s(5), s(1), s(3)], 90.0, &[2, 3, 4, 5]);
    }

    /// Cilj na svakoj četvrtini i svako k za koje je skup jedinstven.
    /// Očekivano se računa celim brojevima.
    #[test]
    fn every_place_on_random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let mut skipped = 0;
        for _ in 0..150 {
            let mut value = -1;
            let step = 1 + next(6);
            let values: Vec<i32> = (0..1 + next(16))
                .map(|_| {
                    value += 1 + next(step) as i32;
                    value
                })
                .collect();
            let tree = build(&values, &mut next);
            for quarter in -8..=4 * value + 8 {
                let away = |v: &i32| (4 * v - quarter).abs();
                let mut sorted = values.clone();
                sorted.sort_by_key(away);
                for k in 1..=values.len() {
                    if k < values.len() && away(&sorted[k - 1]) == away(&sorted[k]) {
                        skipped += 1;
                        continue;
                    }
                    let mut expected = sorted[..k].to_vec();
                    expected.sort_unstable();
                    check(&tree, f64::from(quarter) / 4.0, &expected);
                }
            }
        }
        assert!(skipped > 0);
    }

    /// Najveće stablo kao lanac, na obe strane. Oslobađanje lanca je
    /// rekurzivno i bez optimizacije ne staje u nit testa, koja ima 2 MB.
    #[test]
    fn largest_chains() {
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(chains).expect("nit").join().expect("provera");
    }

    fn chains() {
        let all: Vec<i32> = (0..10_000).map(|i| i * 100_000).collect();
        for to_right in [true, false] {
            let mut tree: Tree = None;
            for i in 0..10_000 {
                let val = all[if to_right { 9_999 - i } else { i }];
                let mut node = TreeNode::new(val);
                let side = if to_right {
                    &mut node.right
                } else {
                    &mut node.left
                };
                *side = tree.take();
                tree = Some(Rc::new(RefCell::new(node)));
            }
            check(&tree, 1e9, &all[9_990..]);
            check(&tree, -5.0, &all[..10]);
            check(&tree, 499_940_000.0, &all[4_997..5_002]);
            check(&tree, 499_940_000.0, &all);
        }
    }
}
