//! LeetCode 112: Path Sum.
//! https://leetcode.com/problems/path-sum/
//!
//! Da li postoji put od korena do lista na kom je zbir vrednosti tačno
//! `target_sum`? Stablo ima od 0 do 5000 čvorova, a vrednosti i traženi
//! zbir su od -1000 do 1000.

pub mod morris;
pub mod recursive;
pub mod rest_stack;
pub mod sums_from_leaves;

use leetcode_types::Tree;

pub type Solver = fn(Tree, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("sums_from_leaves", sums_from_leaves::has_path_sum),
    ("rest_stack", rest_stack::has_path_sum),
    ("morris", morris::has_path_sum),
    ("recursive", recursive::has_path_sum),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::BTreeMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, target: i32, expected: bool) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            let what = format!("{name}: {target}, {before:?}");
            assert_eq!(solve(tree.clone(), target), expected, "{what}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Prazno mesto u zapisu po nivoima; obične vrednosti su do 1000.
    const X: i32 = i32::MAX;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Svi putevi do listova, sleva nadesno, sastavljeni iz imena čvorova.
    fn to_leaves(found: &BTreeMap<String, i32>) -> Vec<Vec<i32>> {
        let is_leaf = |path: &&String| {
            !["L", "R"]
                .iter()
                .any(|side| found.contains_key(&format!("{path}{side}")))
        };
        let values = |path: &String| (0..=path.len()).map(|i| found[&path[..i]]).collect();
        found.keys().filter(is_leaf).map(values).collect()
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

    /// Nasumično stablo sa najviše `n` čvorova i `depth` nivoa. Vrednosti su
    /// oko nule, pa ima i negativnih.
    fn grow(n: usize, depth: usize, values: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 || depth == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(2 * values + 1) as i32 - values as i32);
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

    /// Lanac od n čvorova sa vrednošću `val`; `left(i)` bira stranu na kojoj visi dete čvora i.
    fn chain(n: usize, val: i32, left: impl Fn(usize) -> bool) -> Tree {
        (0..n).rev().fold(None, |child, i| {
            let mut node = TreeNode::new(val);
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
        let first = tree(&[5, 4, 8, 11, X, 13, 4, 7, 2, X, X, X, 1]);
        check(&first, 22, true);
        check(&tree(&[1, 2, 3]), 5, false);
        check(&None, 0, false);
    }

    #[test]
    fn only_a_leaf_ends_a_path() {
        // Zbir je dobar već u korenu, ali koren nije list.
        check(&tree(&[1, 2]), 1, false);
        check(&tree(&[1, X, 2]), 1, false);
        check(&tree(&[1]), 1, true);
        check(&tree(&[1]), 0, false);
        check(&tree(&[0]), 0, true);
    }

    /// Zbir usput pređe traženi, pa se vrati.
    #[test]
    fn negative_values() {
        check(&tree(&[5, 4, X, -3]), 6, true);
        check(&tree(&[-2, X, -3]), -5, true);
        check(&tree(&[1, -2, -3, 1, 3, -2, X, -1]), -1, true);
        check(&tree(&[10, -1000, 5]), -990, true);
    }

    /// Najdublja dozvoljena stabla, i zbirovi daleko izvan traženog opsega.
    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            check(&chain(5_000, 0, |_| true), 0, true);
            check(&chain(5_000, 1_000, |_| false), 1_000, false);
            check(&chain(5_000, -1_000, |i| i % 2 == 0), -1_000, false);
            check(&chain(1_000, 1, |i| i % 3 == 0), 1_000, true);
            check(&chain(1_000, 1, |i| i == 0), 999, false);
        });
    }

    #[test]
    fn widest_allowed() {
        check(&tree(&[0; 5_000]), 0, true);
        check(&tree(&[0; 5_000]), 1, false);
    }

    /// Traži se svaki zbir koji postoji, i po jedan koji je na putu ali ne
    /// do lista.
    #[test]
    fn random_trees() {
        let mut next = random();
        for round in 0..3_000 {
            let n = if round < 10 { 300 } else { next(16) };
            let values = 1 + next(30);
            let tree = grow(n, n, values, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            let sums: Vec<i32> = to_leaves(&found).iter().map(|p| p.iter().sum()).collect();
            let first = found.get("").copied().unwrap_or(0);
            let any = next(101) as i32 - 50;
            for target in sums.iter().copied().take(8).chain([first, any]) {
                check(&tree, target, sums.contains(&target));
            }
        }
    }
}
