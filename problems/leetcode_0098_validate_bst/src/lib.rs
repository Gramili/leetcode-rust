//! LeetCode 98: Validate Binary Search Tree.
//! https://leetcode.com/problems/validate-binary-search-tree/
//!
//! Da li je binarno stablo ispravno stablo pretrage?

pub mod bounds;
pub mod check_subtrees;
pub mod previous_value;
pub mod sorted_list;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("check_subtrees", check_subtrees::is_valid_bst),
    ("sorted_list", sorted_list::is_valid_bst),
    ("previous_value", previous_value::is_valid_bst),
    ("bounds", bounds::is_valid_bst),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from};
    use std::cell::RefCell;
    use std::rc::Rc;

    fn check(tree: &Tree, expected: bool, what: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {what}");
        }
    }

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

    #[test]
    fn leetcode_examples() {
        check(&tree_from(&[2, 1, 3].map(Some)), true, "primer 1");
        let values = [Some(5), Some(1), Some(4), None, None, Some(3), Some(6)];
        check(&tree_from(&values), false, "primer 2");
    }

    #[test]
    fn traps() {
        // Svako dete je na pravoj strani svog roditelja, a unuk 3 nije.
        let values = [Some(5), Some(2), Some(8), None, None, Some(3), Some(9)];
        check(&tree_from(&values), false, "unuk na pogrešnoj strani");
        check(&tree_from(&[Some(2), Some(2)]), false, "jednako levo");
        check(
            &tree_from(&[Some(2), None, Some(2)]),
            false,
            "jednako desno",
        );
        // Granice tipa su dozvoljene vrednosti.
        for val in [i32::MIN, i32::MAX] {
            check(&tree_from(&[Some(val)]), true, "jedan čvor");
            check(&tree_from(&[Some(val), Some(val)]), false, "dva ista");
        }
        let values = [Some(0), Some(i32::MIN), Some(i32::MAX)];
        check(&tree_from(&values), true, "oba kraja tipa");
        let values = [Some(i32::MIN), None, Some(i32::MAX), Some(i32::MIN)];
        check(&tree_from(&values), false, "najmanji se ponavlja");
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
        let mut valid = 0;
        for _ in 0..5_000 {
            let n = 1 + next(12);
            let mut values: Vec<i32> = (0..n).map(|_| next(60) as i32).collect();
            values.sort_unstable();
            if next(2) == 0 {
                let (i, j) = (next(n), next(n));
                values.swap(i, j);
            }
            // Nezavisna provera: obilazak po redu mora strogo da raste.
            let expected = values.windows(2).all(|pair| pair[0] < pair[1]);
            valid += usize::from(expected);
            check(&build(&values, &mut next), expected, &format!("{values:?}"));
        }
        assert!((1_000..4_500).contains(&valid), "{valid}");
    }

    #[test]
    fn largest_chain() {
        // Najveći dozvoljen broj čvorova, svi na istoj strani. I samo
        // oslobađanje takvog stabla je rekurzivno, pa test dobija veći stek.
        let test = || {
            let mut values: Vec<i32> = (0..10_000).collect();
            check(&build(&values, &mut |_| 0), true, "udesno");
            check(&build(&values, &mut |limit| limit - 1), true, "ulevo");
            *values.last_mut().unwrap() = 0;
            check(&build(&values, &mut |_| 0), false, "greška na dnu");
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(test).unwrap().join().unwrap();
    }
}
