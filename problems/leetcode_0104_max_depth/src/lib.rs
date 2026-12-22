//! LeetCode 104: Maximum Depth of Binary Tree.
//! https://leetcode.com/problems/maximum-depth-of-binary-tree/
//!
//! Koliko čvorova ima najduži put od korena do lista? Stablo ima od 0 do
//! 10.000 čvorova.

pub mod depth_stack;
pub mod level_by_level;
pub mod morris;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("level_by_level", level_by_level::max_depth),
    ("depth_stack", depth_stack::max_depth),
    ("morris", morris::max_depth),
    ("recursive", recursive::max_depth),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::BTreeMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: i32) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Zapis po nivoima, gde je -1 prazno mesto.
    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != -1).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Svi čvorovi kao putevi od korena ("" je koren, "L" levo dete), sa
    /// vrednostima. Provera radi samo nad njima, bez koda iz rešenja.
    fn paths(tree: &Tree, path: String, out: &mut BTreeMap<String, i32>) {
        if let Some(node) = tree {
            let node = node.borrow();
            paths(&node.left, format!("{path}L"), out);
            paths(&node.right, format!("{path}R"), out);
            out.insert(path, node.val);
        }
    }

    /// Nasumično stablo sa najviše `n` čvorova i `depth` nivoa.
    fn grow(n: usize, depth: usize, values: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 || depth == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(values) as i32);
        node.left = grow(left, depth - 1, values, next);
        node.right = grow(n - 1 - left, depth - 1, values, next);
        Some(Rc::new(RefCell::new(node)))
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    /// Lanac od n čvorova; `left(i)` bira stranu na kojoj visi dete čvora i.
    fn chain(n: usize, left: impl Fn(usize) -> bool) -> Tree {
        (0..n).rev().fold(None, |child, i| {
            let mut node = TreeNode::new(0);
            if left(i) {
                node.left = child;
            } else {
                node.right = child;
            }
            Some(Rc::new(RefCell::new(node)))
        })
    }

    /// Oslobađanje dugog lanca je i samo rekurzivno, a nit testa ima samo
    /// 2 MB steka, pa duboka stabla idu u nit sa većim.
    fn with_big_stack(work: fn()) {
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[3, 9, 20, -1, -1, 15, 7]), 3);
        check(&tree(&[1, -1, 2]), 2);
    }

    #[test]
    fn small_cases() {
        check(&None, 0);
        check(&tree(&[0]), 1);
        check(&tree(&[1, 2]), 2);
        // Najdublji list nije ni prvi ni poslednji na koji se naiđe.
        check(&tree(&[3, 9, 20, -1, 8, 15, 7, -1, -1, -1, 4]), 4);
    }

    /// Najdublja dozvoljena stabla. Morisu su najteža ona u kojima svaki
    /// silazak levo ima dugačak povratak.
    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            check(&chain(10_000, |_| true), 10_000);
            check(&chain(10_000, |_| false), 10_000);
            check(&chain(10_000, |i| i % 2 == 0), 10_000);
            check(&chain(10_000, |i| i == 0), 10_000);
        });
    }

    #[test]
    fn random_trees() {
        let mut next = random();
        for round in 0..4_000 {
            let n = if round < 10 { 300 } else { next(20) };
            let tree = grow(n, n, 201, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            let longest = found.keys().map(|path| path.len() + 1).max();
            check(&tree, longest.unwrap_or(0) as i32);
        }
    }
}
