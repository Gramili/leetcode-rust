//! LeetCode 109: Convert Sorted List to Binary Search Tree.
//! https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/
//!
//! Od uređene povezane liste napravi uravnoteženo stablo pretrage.
//! Ispravnih stabala ima više, pa testovi proveravaju osobine.

pub mod as_array;
pub mod in_order;
pub mod rotations;
pub mod slow_fast;

use leetcode_types::{ListNode, Tree};

pub type Solver = fn(Option<Box<ListNode>>) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("as_array", as_array::sorted_list_to_bst),
    ("slow_fast", slow_fast::sorted_list_to_bst),
    ("rotations", rotations::sorted_list_to_bst),
    ("in_order", in_order::sorted_list_to_bst),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, tree_to_vec};
    use std::rc::Rc;

    /// Visina stabla; usput upisuje vrednosti redom i proverava visine
    /// podstabala i da li svaki čvor ima tačno jednog vlasnika.
    fn inspect(tree: &Tree, order: &mut Vec<i32>) -> Result<usize, String> {
        let Some(node) = tree else { return Ok(0) };
        if Rc::strong_count(node) != 1 {
            return Err("ostao je dodatni vlasnik".into());
        }
        let node = node.borrow();
        let left = inspect(&node.left, order)?;
        order.push(node.val);
        let right = inspect(&node.right, order)?;
        if left.abs_diff(right) > 1 {
            return Err(format!("čvor {}: visine {left} i {right}", node.val));
        }
        Ok(1 + left.max(right))
    }

    fn check(values: &[i32]) {
        // Za n čvorova niže stablo ne postoji, i sva četiri ga dostižu.
        let lowest = (usize::BITS - values.len().leading_zeros()) as usize;
        for (name, solve) in SOLUTIONS {
            let tree = solve(list_from(values));
            let mut order = Vec::new();
            let height = inspect(&tree, &mut order).unwrap_or_else(|e| panic!("{name}: {e}"));
            assert_eq!(order, values, "{name}");
            assert_eq!(height, lowest, "{name}: {}", values.len());
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[-10, -3, 0, 5, 9]);
        check(&[]);
        // Baš odgovor koji stoji u tekstu prvog primera.
        let shown = [Some(0), Some(-3), Some(9), Some(-10), None, Some(5)];
        let tree = in_order::sorted_list_to_bst(list_from(&[-10, -3, 0, 5, 9]));
        assert_eq!(tree_to_vec(&tree), shown);
    }

    /// Za n = 2^k - 1 rotacije nemaju šta da skinu u prvom krugu, pa su
    /// dužine oko stepena dvojke najosetljivije. Ovde su sve do 1.000.
    #[test]
    fn every_short_length() {
        for n in 0..=1_000 {
            check(&(0..n).map(|x| 3 * x - 500).collect::<Vec<_>>());
        }
    }

    #[test]
    fn largest_input() {
        check(&(0..20_000).map(|x| 10 * x - 100_000).collect::<Vec<_>>());
    }

    /// Tekst zadatka kaže „uređena“, a ne „strogo rastuća“.
    #[test]
    fn equal_values() {
        check(&[7; 12]);
        check(&[1, 1, 2, 2, 2, 3, 3]);
    }

    #[test]
    fn random_values() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..2_000 {
            let mut values: Vec<i32> = (0..next(60)).map(|_| next(101) as i32 - 50).collect();
            values.sort_unstable();
            check(&values);
            // Tri rešenja dele listu na istom mestu, pa je i stablo isto.
            let tree = in_order::sorted_list_to_bst(list_from(&values));
            assert_eq!(tree, as_array::sorted_list_to_bst(list_from(&values)));
            assert_eq!(tree, slow_fast::sorted_list_to_bst(list_from(&values)));
        }
    }

    /// Rotacije puštaju samo poslednji nivo da bude nepotpun, ali ga ne
    /// pune istim redom kao deljenje na pola.
    #[test]
    fn rotations_give_another_shape() {
        let flat = |solve: Solver| tree_to_vec(&solve(list_from(&[1, 2, 3, 4, 5, 6, 7, 8, 9, 10])));
        assert_ne!(
            flat(rotations::sorted_list_to_bst),
            flat(in_order::sorted_list_to_bst)
        );
        // Svi čvorovi iznad poslednjeg nivoa postoje.
        assert!(
            flat(rotations::sorted_list_to_bst)[..7]
                .iter()
                .all(Option::is_some)
        );
    }
}
