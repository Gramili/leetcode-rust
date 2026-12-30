//! LeetCode 404: Sum of Left Leaves.
//! https://leetcode.com/problems/sum-of-left-leaves/
//!
//! Saberi vrednosti svih listova koji su nečije levo dete. Stablo ima od 1
//! do 1000 čvorova, sa vrednostima od -1000 do 1000.

pub mod explicit_stack;
pub mod morris;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recursive", recursive::sum_of_left_leaves),
    ("explicit_stack", explicit_stack::sum_of_left_leaves),
    ("morris", morris::sum_of_left_leaves),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Rešenje daje očekivan zbir i ne ostavlja trag u stablu.
    fn check_one(name: &str, solve: Solver, tree: &Tree, expected: i32) {
        let before = tree_to_vec(tree);
        assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
        assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
        if let Some(root) = tree {
            assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
        }
    }

    fn check(tree: &Tree, expected: i32) {
        for (name, solve) in SOLUTIONS {
            check_one(name, solve, tree, expected);
        }
    }

    /// Prazno mesto u zapisu po nivoima; obične vrednosti su do 1000.
    const X: i32 = i32::MAX;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Lanac od n čvorova; `left(i)` bira stranu na kojoj visi dete čvora i.
    /// Vrednost čvora i je `i + 1`.
    fn chain(n: usize, left: impl Fn(usize) -> bool) -> Tree {
        (0..n).rev().fold(None, |child, i| {
            let mut node = TreeNode::new(i as i32 + 1);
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
        check(&tree(&[3, 9, 20, X, X, 15, 7]), 24);
        check(&tree(&[1]), 0);
    }

    #[test]
    fn root_is_a_leaf() {
        check(&tree(&[-7]), 0);
        // Prazno stablo zadatak ne daje, ali odgovor je jasan.
        check(&None, 0);
    }

    #[test]
    fn left_child_that_is_not_a_leaf() {
        // 2 je levo dete, ali ima decu. Od njih je levo samo 4.
        check(&tree(&[1, 2, 3, 4, 5]), 4);
        // Levo dete sa jednim, desnim detetom: nema nijednog levog lista.
        check(&tree(&[1, 2, X, X, 3]), 0);
        check(&tree(&[1, 2, X, 3]), 3);
    }

    #[test]
    fn negative_and_equal_values() {
        check(&tree(&[0, -1000, 5]), -1000);
        check(&tree(&[5; 7]), 10);
        check(&tree(&[1, -3, 2, X, X, 3]), 0);
    }

    /// Najdublja dozvoljena stabla, u običnoj niti testa.
    #[test]
    fn deepest_allowed() {
        // Samo poslednji čvor je list, i levi je ako tako visi.
        check(&chain(1_000, |_| true), 1_000);
        check(&chain(1_000, |_| false), 0);
        check(&chain(1_000, |i| i % 2 == 0), 1_000);
        check(&chain(1_000, |i| i % 2 == 1), 0);
    }

    /// Daleko preko granice zadatka: dva rešenja ne troše stack programa.
    /// Samo oslobađanje lanca jeste rekurzivno, pa nit dobija veliki stack.
    #[test]
    fn far_deeper_than_allowed() {
        let big = std::thread::Builder::new().stack_size(512 << 20);
        let work = || {
            let tree = chain(200_000, |_| true);
            check_one("stek", explicit_stack::sum_of_left_leaves, &tree, 200_000);
            check_one("moris", morris::sum_of_left_leaves, &tree, 200_000);
        };
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn largest_sum() {
        // Potpuno stablo od 1000 čvorova: 500 listova, 250 levih.
        let full = tree(&[1000; 999]);
        check(&full, 250_000);
        check(&tree(&[-1000; 999]), -250_000);
        // Hiljaditi čvor je levo dete, a njegov roditelj više nije list.
        check(&tree(&[1000; 1_000]), 250_000);
    }

    /// Nasumično stablo i spisak čvorova kao puteva od korena, "L" i "R".
    fn grow(
        n: usize,
        path: String,
        next: &mut impl FnMut(usize) -> usize,
        out: &mut Vec<(String, i32)>,
    ) -> Tree {
        if n == 0 {
            return None;
        }
        let (left, val) = (next(n), next(2001) as i32 - 1000);
        let mut node = TreeNode::new(val);
        node.left = grow(left, format!("{path}L"), next, out);
        node.right = grow(n - 1 - left, format!("{path}R"), next, out);
        out.push((path, val));
        Some(Rc::new(RefCell::new(node)))
    }

    /// Uzor radi samo nad putevima: put se završava sa L, a nijedan drugi
    /// ga ne produžava.
    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..5_000 {
            let n = if round < 5 { 1_000 } else { 1 + next(16) };
            let mut nodes = Vec::new();
            let tree = grow(n, String::new(), &mut next, &mut nodes);
            let paths: std::collections::HashSet<&str> =
                nodes.iter().map(|(path, _)| path.as_str()).collect();
            let expected = nodes
                .iter()
                .filter(|(path, _)| path.ends_with('L'))
                .filter(|(path, _)| {
                    let child = |side| paths.contains(format!("{path}{side}").as_str());
                    !child('L') && !child('R')
                })
                .map(|(_, val)| val)
                .sum();
            check(&tree, expected);
        }
    }
}
