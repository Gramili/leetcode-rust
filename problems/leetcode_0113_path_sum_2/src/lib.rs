//! LeetCode 113: Path Sum II.
//! https://leetcode.com/problems/path-sum-ii/
//!
//! Svi putevi od korena do lista na kojima je zbir vrednosti tačno
//! `target_sum`. Stablo ima od 0 do 5000 čvorova, a vrednosti i traženi
//! zbir su od -1000 do 1000.

pub mod backtracking;
pub mod depth_stack;
pub mod parent_links;
pub mod path_copies;

use leetcode_types::Tree;

pub type Solver = fn(Tree, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("path_copies", path_copies::path_sum),
    ("parent_links", parent_links::path_sum),
    ("depth_stack", depth_stack::path_sum),
    ("backtracking", backtracking::path_sum),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::BTreeMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, target: i32, expected: &[Vec<i32>]) {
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
        let first = tree(&[5, 4, 8, 11, X, 13, 4, 7, 2, X, X, 5, 1]);
        check(&first, 22, &[vec![5, 4, 11, 2], vec![5, 8, 4, 5]]);
        check(&tree(&[1, 2, 3]), 5, &[]);
        check(&tree(&[1, 2]), 0, &[]);
    }

    #[test]
    fn small_cases() {
        check(&None, 0, &[]);
        check(&tree(&[7]), 7, &[vec![7]]);
        // Zbir je dobar u korenu, ali koren nije list.
        check(&tree(&[1, 2]), 1, &[]);
        // Dva puta sa istim brojevima su dva odgovora.
        check(&tree(&[1, 2, 2]), 3, &[vec![1, 2], vec![1, 2]]);
        check(&tree(&[5, 4, X, -3]), 6, &[vec![5, 4, -3]]);
    }

    /// Isti čvor je na više puteva, i svaki dobija svoju kopiju.
    #[test]
    fn every_leaf_counts() {
        check(&tree(&[0; 7]), 0, &vec![vec![0; 3]; 4]);
        check(&tree(&[0; 4_095]), 0, &vec![vec![0; 12]; 2_048]);
        check(&tree(&[0; 4_095]), 1, &[]);
    }

    /// Dugačak lanac, pa puno stablo: izlaz je mnogo veći od ulaza.
    #[test]
    fn largest_output() {
        with_big_stack(|| {
            let mut root = tree(&[0; 2_047]);
            for _ in 0..2_900 {
                let mut node = TreeNode::new(0);
                node.left = root;
                root = Some(Rc::new(RefCell::new(node)));
            }
            check(&root, 0, &vec![vec![0; 2_911]; 1_024]);
        });
    }

    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            check(&chain(5_000, 0, |_| true), 0, &[vec![0; 5_000]]);
            check(&chain(5_000, 1_000, |_| false), 1_000, &[]);
            check(&chain(1_000, 1, |i| i % 2 == 0), 1_000, &[vec![1; 1_000]]);
        });
    }

    #[test]
    fn random_trees() {
        let mut next = random();
        let mut several = 0;
        for round in 0..4_000 {
            let n = if round < 10 { 300 } else { next(20) };
            let values = next(5);
            let tree = grow(n, n, values, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            let all = to_leaves(&found);
            let sum = |path: &[i32]| path.iter().sum::<i32>();
            // Cilj je zbir nasumičnog puta, pa rešenja skoro uvek ima.
            let target = match all.len() {
                0 => 0,
                count => sum(&all[next(count)]) + i32::from(next(8) == 0),
            };
            let want: Vec<_> = all.into_iter().filter(|p| sum(p) == target).collect();
            several += usize::from(want.len() > 1);
            check(&tree, target, &want);
        }
        assert!(several > 500, "{several}");
    }
}
