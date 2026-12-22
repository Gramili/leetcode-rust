//! LeetCode 250: Count Univalue Subtrees.
//! https://leetcode.com/problems/count-univalue-subtrees/
//!
//! Koliko podstabala ima sve čvorove iste vrednosti? Stablo ima od 0 do 1000
//! čvorova, a vrednosti su od -1000 do 1000.

pub mod bottom_up;
pub mod reverse_levels;
pub mod top_down;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("top_down", top_down::count_unival_subtrees),
    ("reverse_levels", reverse_levels::count_unival_subtrees),
    ("bottom_up", bottom_up::count_unival_subtrees),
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

    /// Lanac od n čvorova; `left(i)` bira stranu na kojoj visi dete čvora i.
    fn chain(n: usize, left: impl Fn(usize) -> bool, val: impl Fn(usize) -> i32) -> Tree {
        (0..n).rev().fold(None, |child, i| {
            let mut node = TreeNode::new(val(i));
            if left(i) {
                node.left = child;
            } else {
                node.right = child;
            }
            Some(Rc::new(RefCell::new(node)))
        })
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[5, 1, 5, 5, 5, -1, 5]), 4);
        check(&None, 0);
        check(&tree(&[5, 5, 5, 5, 5, -1, 5]), 6);
    }

    /// Levo nije u redu, a desno ima šta da se broji. Rešenje koje posle
    /// levog odgovora preskoči desnu stranu ovde vrati premalo.
    #[test]
    fn right_side_still_counts() {
        check(&tree(&[5, 5, 5, 5, 3, 5, 5, -1, -1, -1, -1, 5]), 6);
        check(&tree(&[1, 2, 3, 4, -1, 3, 3]), 4);
    }

    #[test]
    fn small_cases() {
        // koren jednak nuli, a i različit od nje: pozivu za koren se
        // prosleđuje nula, i to ne sme da se vidi u rezultatu
        check(&tree(&[0]), 1);
        check(&tree(&[7]), 1);
        check(&tree(&[7, 7]), 2);
        check(&tree(&[7, 8]), 1);
        // deca su međusobno ista, ali ne i kao roditelj
        check(&tree(&[1, 2, 2]), 2);
        // isto kao unuk, a između je drugi broj
        check(&tree(&[4, 6, -1, 4]), 1);
        let low = tree_from(&[Some(-1000), Some(-1000), Some(1000)]);
        check(&low, 2);
    }

    /// Najdublje stablo koje zadatak dozvoljava, na niti sa malim stekom.
    #[test]
    fn largest_allowed() {
        let small = std::thread::Builder::new().stack_size(512 << 10);
        let work = || {
            check(&chain(1_000, |_| true, |_| 7), 1_000);
            check(&chain(1_000, |i| i % 2 == 0, |_| 7), 1_000);
            // drugačiji je samo koren, pa samo list
            check(&chain(1_000, |_| false, |i| i32::from(i > 0)), 999);
            check(&chain(1_000, |_| true, |i| i32::from(i < 999)), 1);
        };
        small.spawn(work).unwrap().join().unwrap();
    }

    /// Spisak po nivoima ne zavisi od dubine: 200 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let root = chain(200_000, |i| i % 3 == 0, |_| 1);
        let count = reverse_levels::count_unival_subtrees(root.clone());
        assert_eq!(count, 200_000);
        // Obično oslobađanje je rekurzivno, pa bi baš ono prepunilo stack.
        let mut waiting = vec![root];
        while let Some(spot) = waiting.pop() {
            if let Some(node) = spot {
                let mut node = node.borrow_mut();
                waiting.extend([node.left.take(), node.right.take()]);
            }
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

    /// Svi čvorovi kao putevi od korena ("" je koren, "L" levo dete).
    fn paths(tree: &Tree, path: String, out: &mut BTreeMap<String, i32>) {
        if let Some(node) = tree {
            let node = node.borrow();
            paths(&node.left, format!("{path}L"), out);
            paths(&node.right, format!("{path}R"), out);
            out.insert(path, node.val);
        }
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
        for _ in 0..6_000 {
            let (n, values) = (next(20), 1 + next(3));
            let tree = grow(n, 8, values, &mut next);
            let mut found = BTreeMap::new();
            paths(&tree, String::new(), &mut found);
            // Čvor je u podstablu kad njegov put počinje putem do vrha.
            let uniform = |top: &str, val: i32| {
                let mut below = found.iter().filter(|(path, _)| path.starts_with(top));
                below.all(|(_, &x)| x == val)
            };
            let want = found.iter().filter(|(top, val)| uniform(top, **val));
            check(&tree, want.count() as i32);
        }
    }
}
