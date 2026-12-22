//! LeetCode 100: Same Tree.
//! https://leetcode.com/problems/same-tree/
//!
//! Da li dva binarna stabla imaju isti oblik i iste vrednosti na istim
//! mestima? Stabla imaju od 0 do 100 čvorova.

pub mod as_text;
pub mod level_by_level;
pub mod pair_stack;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree, Tree) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("as_text", as_text::is_same_tree),
    ("level_by_level", level_by_level::is_same_tree),
    ("pair_stack", pair_stack::is_same_tree),
    ("recursive", recursive::is_same_tree),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    fn check(p: &[Option<i32>], q: &[Option<i32>], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(tree_from(p), tree_from(q)),
                expected,
                "{name}: {p:?} i {q:?}"
            );
            assert_eq!(
                solve(tree_from(q), tree_from(p)),
                expected,
                "{name}, obrnuto: {p:?} i {q:?}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        let all = [Some(1), Some(2), Some(3)];
        check(&all, &all, true);
        check(&[Some(1), Some(2)], &[Some(1), None, Some(2)], false);
        check(
            &[Some(1), Some(2), Some(1)],
            &[Some(1), Some(1), Some(2)],
            false,
        );
    }

    #[test]
    fn empty_trees() {
        check(&[], &[], true);
        check(&[], &[Some(0)], false);
        check(&[Some(0)], &[Some(0)], true);
        check(&[Some(-10_000)], &[Some(10_000)], false);
    }

    /// Zapis u tekst bi bez zareza ovde pogrešio.
    #[test]
    fn digits_do_not_run_together() {
        check(&[Some(1), Some(12)], &[Some(11), Some(2)], false);
        check(&[Some(1), Some(-2)], &[Some(1), Some(2)], false);
    }

    /// Lanac od n čvorova; `left(i)` bira stranu za i-ti korak.
    fn chain(n: i32, left: impl Fn(i32) -> bool) -> Tree {
        (0..n).rev().fold(None, |child, val| {
            let mut node = TreeNode::new(val);
            if left(val) {
                node.left = child;
            } else {
                node.right = child;
            }
            Some(Rc::new(RefCell::new(node)))
        })
    }

    /// Najdublje dozvoljeno stablo, i deset puta dublje od toga.
    #[test]
    fn deep_chains() {
        for n in [100, 1_000] {
            for (name, solve) in SOLUTIONS {
                let zigzag = |i| i % 2 == 0;
                assert!(solve(chain(n, zigzag), chain(n, zigzag)), "{name}");
                // Poslednji čvor je na drugoj strani.
                let twisted = |i| zigzag(i) != (i == n - 2);
                assert!(!solve(chain(n, zigzag), chain(n, twisted)), "{name}");
                assert!(!solve(chain(n, zigzag), chain(n - 1, zigzag)), "{name}");
            }
        }
    }

    #[test]
    fn random_small_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        /// Malo oblika i vrednosti, da bi jednaka stabla bila česta.
        fn grow(depth: u32, next: &mut impl FnMut(u64) -> u64) -> Tree {
            if depth == 0 || next(3) == 0 {
                return None;
            }
            let mut node = TreeNode::new(next(2) as i32);
            node.left = grow(depth - 1, next);
            node.right = grow(depth - 1, next);
            Some(Rc::new(RefCell::new(node)))
        }
        let mut equal = 0;
        for _ in 0..5_000 {
            let (p, q) = (grow(3, &mut next), grow(3, &mut next));
            // Zapis po nivoima je jednoznačan i ne deli kod sa rešenjima.
            let want = tree_to_vec(&p) == tree_to_vec(&q);
            equal += usize::from(want);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(p.clone(), q.clone()), want, "{name}");
                assert!(solve(p.clone(), p.clone()), "{name}");
            }
        }
        assert!(equal > 100, "jednakih je bilo samo {equal}");
    }
}
