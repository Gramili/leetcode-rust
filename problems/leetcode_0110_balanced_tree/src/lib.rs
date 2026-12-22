//! LeetCode 110: Balanced Binary Tree.
//! https://leetcode.com/problems/balanced-binary-tree/
//!
//! Da li se kod svakog čvora visine levog i desnog podstabla razlikuju
//! najviše za jedan? Stablo ima od 0 do 5000 čvorova.

pub mod bottom_up;
pub mod reverse_levels;
pub mod top_down;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("top_down", top_down::is_balanced),
    ("reverse_levels", reverse_levels::is_balanced),
    ("bottom_up", bottom_up::is_balanced),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::BTreeMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: bool) {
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
        check(&tree(&[3, 9, 20, -1, -1, 15, 7]), true);
        check(&tree(&[1, 2, 2, 3, 3, -1, -1, 4, 4]), false);
        check(&None, true);
    }

    #[test]
    fn small_cases() {
        check(&tree(&[1]), true);
        check(&tree(&[1, 2]), true);
        check(&tree(&[1, 2, -1, 3]), false);
        check(&tree(&[1, -1, 2, -1, 3]), false);
    }

    /// Koren je u redu, jer su obe strane iste visine, a greška je niže.
    #[test]
    fn fault_below_the_root() {
        check(&tree(&[1, 2, 2, 3, -1, -1, 3, 4, -1, -1, 4]), false);
        check(&tree(&[1, 2, 3, 4, 5, -1, 7, 8, -1, -1, -1, 9]), false);
    }

    /// Uravnoteženo je i kad listovi nisu na susednim nivoima: najplići je
    /// ovde na trećem, a najdublji na petom.
    #[test]
    fn leaves_far_apart() {
        check(
            &tree(&[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, -1, 11, -1, -1, -1, 12]),
            true,
        );
    }

    /// Najteže za merenje od vrha: svaki čvor na levom putu je u redu, jer
    /// desno ima lanac skoro iste visine, a greška je tek na dnu.
    fn late_fault(height: usize) -> Tree {
        if height == 3 {
            return chain(3, |_| true);
        }
        let mut node = TreeNode::new(0);
        node.left = late_fault(height - 1);
        node.right = chain(height - 2, |_| false);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn largest_allowed() {
        with_big_stack(|| {
            check(&chain(5_000, |_| true), false);
            check(&chain(5_000, |i| i % 2 == 0), false);
            check(&late_fault(100), false);
            check(&full(12), true);
        });
    }

    fn full(height: usize) -> Tree {
        let mut node = TreeNode::new(1);
        if height > 1 {
            (node.left, node.right) = (full(height - 1), full(height - 1));
        }
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn random_trees() {
        let mut next = random();
        let mut good = 0;
        for _ in 0..6_000 {
            let n = next(16);
            let tree = grow(n, 4 + next(2), 10, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            let height = |start: String| {
                let below = found.keys().filter(|path| path.starts_with(&start));
                below
                    .map(|path| path.len() + 1 - start.len())
                    .max()
                    .unwrap_or(0)
            };
            let want = found
                .keys()
                .all(|path| height(format!("{path}L")).abs_diff(height(format!("{path}R"))) <= 1);
            good += usize::from(want);
            check(&tree, want);
        }
        assert!((500..5_500).contains(&good), "{good}");
    }
}
