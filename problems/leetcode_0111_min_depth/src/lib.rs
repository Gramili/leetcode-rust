//! LeetCode 111: Minimum Depth of Binary Tree.
//! https://leetcode.com/problems/minimum-depth-of-binary-tree/
//!
//! Koliko čvorova ima najkraći put od korena do lista? Stablo ima od 0 do
//! 100.000 čvorova.

pub mod level_by_level;
pub mod pruned_descent;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recursive", recursive::min_depth),
    ("pruned_descent", pruned_descent::min_depth),
    ("level_by_level", level_by_level::min_depth),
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
        let big = std::thread::Builder::new().stack_size(512 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[3, 9, 20, -1, -1, 15, 7]), 2);
        check(&tree(&[2, -1, 3, -1, 4, -1, 5, -1, 6]), 5);
    }

    #[test]
    fn small_cases() {
        check(&None, 0);
        check(&tree(&[0]), 1);
        // Prazno mesto uz koren nije list.
        check(&tree(&[1, 2]), 2);
        check(&tree(&[1, -1, 2]), 2);
        // Najbliži list je poslednji na svom nivou.
        check(&tree(&[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), 3);
    }

    /// Lanac je najduži mogući put, a sa listom uz koren je odgovor 2 iako
    /// je sve ostalo duboko.
    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            check(&chain(100_000, |_| true), 100_000);
            check(&chain(100_000, |_| false), 100_000);
            check(&chain(100_000, |i| i % 2 == 0), 100_000);
            let long = chain(99_999, |_| true);
            long.as_ref().unwrap().borrow_mut().right = tree(&[1]);
            check(&long, 2);
        });
    }

    /// Potpuno stablo: svi listovi su na poslednjem nivou.
    #[test]
    fn widest_allowed() {
        check(&tree(&[1; 65_535]), 16);
        check(&tree(&[1; 100_000]), 16);
    }

    #[test]
    fn random_trees() {
        let mut next = random();
        for round in 0..4_000 {
            let n = if round < 10 { 300 } else { next(20) };
            let tree = grow(n, n, 201, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            let is_leaf = |path: &&String| {
                !["L", "R"]
                    .iter()
                    .any(|side| found.contains_key(&format!("{path}{side}")))
            };
            let shortest = found
                .keys()
                .filter(is_leaf)
                .map(|path| path.len() + 1)
                .min();
            check(&tree, shortest.unwrap_or(0) as i32);
        }
    }
}
