//! LeetCode 333: Largest BST Subtree.
//! https://leetcode.com/problems/largest-bst-subtree/
//!
//! Koliko čvorova ima najveće podstablo koje je stablo pretrage? Podstablo
//! čine čvor i svi njegovi potomci. Čvorova je od 0 do 10^4, a vrednosti su
//! od -10^4 do 10^4 i smeju da se ponavljaju.

pub mod bottom_up;
pub mod rising_run;
pub mod top_down;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("top_down", top_down::largest_bst_subtree),
    ("bottom_up", bottom_up::largest_bst_subtree),
    ("rising_run", rising_run::largest_bst_subtree),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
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
        check(&tree(&[10, 5, 15, 1, 8, -1, 7]), 3);
        check(&tree(&[4, 2, 7, 2, 3, 5, -1, 2, -1, -1, -1, -1, -1, 1]), 2);
    }

    #[test]
    fn small_cases() {
        check(&None, 0);
        check(&tree(&[3]), 1);
        check(&tree(&[3, 1, 5]), 3);
        // jednake vrednosti nisu dozvoljene ni levo ni desno
        check(&tree(&[3, 3]), 1);
        check(&tree(&[3, -1, 3]), 1);
        let ends = [Some(0), Some(-10_000), Some(10_000)];
        check(&tree_from(&ends), 3);
    }

    /// Oba deteta su na pravoj strani, ali dublji čvor nije.
    #[test]
    fn deep_node_breaks_the_rule() {
        check(&tree(&[10, 5, 15, 1, 8, 7, 20, -1, -1, 6]), 4);
        check(&tree(&[10, 5, 15, 1, 12]), 3);
    }

    /// Levo nije u redu, a najveće je desno.
    #[test]
    fn right_side_still_counts() {
        check(&tree(&[9, 4, 20, 6, -1, 15, 30]), 3);
    }

    /// Najdublja dozvoljena stabla. Bez optimizacija su okviri veliki, pa
    /// test dobija veći stack.
    #[test]
    fn largest_allowed() {
        let work = || {
            let n = 10_000;
            check(&chain(n, |_| false, |i| i as i32), n as i32);
            check(&chain(n, |_| true, |i| -(i as i32)), n as i32);
            // samo je najdublji čvor na pogrešnoj strani
            let wrong = |i| if i == n - 1 { -1 } else { i as i32 };
            let tree = chain(n, |_| false, wrong);
            check(&tree, 1);
            // naizmenično levo i desno, a granice se stalno sužavaju
            let zigzag = |i: usize| {
                let half = (i / 2) as i32;
                if i.is_multiple_of(2) {
                    half
                } else {
                    9_999 - half
                }
            };
            check(&chain(n, |i| i % 2 == 1, zigzag), n as i32);
        };
        let big = std::thread::Builder::new().stack_size(32 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    /// Nasumičan oblik. `sorted` daje stablo pretrage, a zatim se neke
    /// vrednosti pokvare.
    fn grow(n: usize, start: i32, spoil: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut val = start + left as i32;
        if spoil > 0 && next(spoil) == 0 {
            val = next(30) as i32;
        }
        let mut node = TreeNode::new(val);
        node.left = grow(left, start, spoil, next);
        node.right = grow(n - 1 - left, start + left as i32 + 1, spoil, next);
        Some(Rc::new(RefCell::new(node)))
    }

    /// Sve vrednosti podstabla, svako u svom spisku: uzor bez ijedne prečice.
    fn all_values(tree: &Tree, lists: &mut Vec<Vec<i32>>) -> Vec<i32> {
        let Some(node) = tree else { return Vec::new() };
        let node = node.borrow();
        let mut values = all_values(&node.left, lists);
        values.push(node.val);
        values.extend(all_values(&node.right, lists));
        lists.push(values.clone());
        values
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
        for round in 0..8_000 {
            let tree = grow(next(25), 0, [0, 2, 5, 12][round % 4], &mut next);
            let mut lists = Vec::new();
            all_values(&tree, &mut lists);
            let good = lists.iter().filter(|v| v.is_sorted_by(|a, b| a < b));
            let want = good.map(Vec::len).max().unwrap_or(0);
            check(&tree, want as i32);
        }
    }
}
