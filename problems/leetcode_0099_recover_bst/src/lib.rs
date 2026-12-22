//! LeetCode 99: Recover Binary Search Tree.
//! https://leetcode.com/problems/recover-binary-search-tree/
//!
//! U stablu pretrage su dve vrednosti greškom zamenjene; vrati ih na mesto.

pub mod morris;
pub mod sort_values;
pub mod two_violations;

use leetcode_types::Tree;

pub type Solver = fn(&mut Tree);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("sort_values", sort_values::recover_tree),
    ("two_violations", two_violations::recover_tree),
    ("morris", morris::recover_tree),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Stablo kome je obilazak po redu baš `values`.
    fn build(values: &[i32], pick: &mut impl FnMut(usize) -> usize) -> Tree {
        if values.is_empty() {
            return None;
        }
        let middle = pick(values.len());
        let mut node = TreeNode::new(values[middle]);
        node.left = build(&values[..middle], pick);
        node.right = build(&values[middle + 1..], pick);
        Some(Rc::new(RefCell::new(node)))
    }

    fn check(broken: &[Option<i32>], fixed: &[Option<i32>]) {
        for (name, solve) in SOLUTIONS {
            let mut tree = tree_from(broken);
            solve(&mut tree);
            assert_eq!(tree_to_vec(&tree), fixed, "{name}: {broken:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[Some(1), Some(3), None, None, Some(2)],
            &[Some(3), Some(1), None, None, Some(2)],
        );
        check(
            &[Some(3), Some(1), Some(4), None, None, Some(2)],
            &[Some(2), Some(1), Some(4), None, None, Some(3)],
        );
    }

    #[test]
    fn every_pair_in_small_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut seed = move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        };
        for n in 2..=12 {
            for i in 0..n {
                for j in i + 1..n {
                    let shape = seed();
                    // Isto seme daje isti oblik i za pokvareno i za ispravno.
                    let pick = |mut s: u64| {
                        move |limit: usize| {
                            s = s.wrapping_mul(6_364_136_223_846_793_005).wrapping_add(1);
                            ((s >> 33) % limit as u64) as usize
                        }
                    };
                    let good: Vec<i32> = (0..n as i32).map(|x| x * 3 - 7).collect();
                    let mut bad = good.clone();
                    bad.swap(i, j);
                    let fixed = tree_to_vec(&build(&good, &mut pick(shape)));
                    for (name, solve) in SOLUTIONS {
                        let mut tree = build(&bad, &mut pick(shape));
                        solve(&mut tree);
                        assert_eq!(tree_to_vec(&tree), fixed, "{name}: {bad:?}");
                        // Nijedna nit ni dodatni vlasnik nisu ostali.
                        assert_eq!(Rc::strong_count(tree.as_ref().unwrap()), 1, "{name}");
                    }
                }
            }
        }
    }

    #[test]
    fn extreme_values() {
        check(
            &[Some(0), Some(i32::MAX), Some(i32::MIN)],
            &[Some(0), Some(i32::MIN), Some(i32::MAX)],
        );
    }

    #[test]
    fn largest_chains() {
        let good: Vec<i32> = (0..1_000).collect();
        let mut bad = good.clone();
        bad.swap(0, 999);
        for last in [false, true] {
            let mut pick = |limit: usize| if last { limit - 1 } else { 0 };
            let fixed = tree_to_vec(&build(&good, &mut pick));
            for (name, solve) in SOLUTIONS {
                let mut tree = build(&bad, &mut pick);
                solve(&mut tree);
                assert!(tree_to_vec(&tree) == fixed, "{name}");
            }
        }
    }
}
