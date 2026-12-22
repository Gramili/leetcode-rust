//! LeetCode 173: Binary Search Tree Iterator.
//! https://leetcode.com/problems/binary-search-tree-iterator/
//!
//! Napravi `BSTIterator(root)` sa `next()`, koji vraća sledeću vrednost po
//! veličini, i `has_next()`. Čvorova je od 1 do 10⁵, vrednosti su od 0 do
//! 10⁶, poziva je najviše 10⁵. Dodatno se pita: može li oboje u proseku
//! O(1), uz memoriju O(h)?
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `BSTIterator`, a
//! `SOLUTIONS` za svaku daje funkciju koja uzme prvih `limit` vrednosti.

pub mod all_first;
pub mod from_root;
pub mod left_path;
pub mod morris;

use leetcode_types::Tree;

/// Napravi iterator, dopiši u niz prvih `limit` vrednosti (ili sve, ako ih
/// je manje), i odbaci iterator.
pub type Runner = fn(Tree, usize, &mut Vec<i32>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |root: Tree, limit: usize, out: &mut Vec<i32>| {
            let mut iterator = $module::BSTIterator::new(root);
            for _ in 0..limit {
                if !iterator.has_next() {
                    break;
                }
                out.push(iterator.next());
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("all_first", runner!(all_first)),
    ("left_path", runner!(left_path)),
    ("morris", runner!(morris)),
    ("from_root", runner!(from_root)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja vrate prvih `limit`, i stablo ostave kakvo je bilo.
    fn check_first(tree: &Tree, sorted: &[i32], limit: usize) {
        let before = tree_to_vec(tree);
        for (name, run) in SOLUTIONS {
            let mut out = Vec::new();
            run(tree.clone(), limit, &mut out);
            assert_eq!(out, sorted[..limit.min(sorted.len())], "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Nasumično stablo pretrage: rastuće vrednosti se dele redom.
    fn build(values: &[i32], next: &mut impl FnMut(usize) -> usize) -> Tree {
        if values.is_empty() {
            return None;
        }
        let middle = next(values.len());
        let mut node = TreeNode::new(values[middle]);
        node.left = build(&values[..middle], next);
        node.right = build(&values[middle + 1..], next);
        Some(Rc::new(RefCell::new(node)))
    }

    /// Lanac na jednu stranu, i rastavljanje bez rekurzije: i samo brisanje
    /// lanca od 10⁵ čvorova bi inače moglo da prepuni stack.
    fn chain(n: i32, to_left: bool) -> Tree {
        let mut below = None;
        for i in 0..n {
            let mut node = TreeNode::new(if to_left { i } else { n - 1 - i });
            if to_left {
                node.left = below;
            } else {
                node.right = below;
            }
            below = Some(Rc::new(RefCell::new(node)));
        }
        below
    }

    fn dismantle(tree: Tree) {
        let mut waiting = vec![tree];
        while let Some(spot) = waiting.pop() {
            if let Some(node) = spot {
                let mut node = node.borrow_mut();
                waiting.push(node.left.take());
                waiting.push(node.right.take());
            }
        }
    }

    #[test]
    fn leetcode_example() {
        // ["BSTIterator","next","next","hasNext","next","hasNext",
        //  "next","hasNext","next","hasNext"]
        macro_rules! calls {
            ($module:ident) => {{
                let values = [Some(7), Some(3), Some(15), None, None, Some(9), Some(20)];
                let mut iterator = $module::BSTIterator::new(tree_from(&values));
                assert_eq!(iterator.next(), 3);
                assert_eq!(iterator.next(), 7);
                assert!(iterator.has_next());
                assert_eq!(iterator.next(), 9);
                assert!(iterator.has_next());
                assert_eq!(iterator.next(), 15);
                assert!(iterator.has_next());
                assert_eq!(iterator.next(), 20);
                assert!(!iterator.has_next());
            }};
        }
        calls!(all_first);
        calls!(left_path);
        calls!(morris);
        calls!(from_root);
    }

    #[test]
    fn small_and_extreme() {
        check_first(&tree_from(&[Some(0)]), &[0], 1);
        check_first(
            &tree_from(&[Some(1), Some(0), Some(1_000_000)]),
            &[0, 1, 1_000_000],
            3,
        );
        check_first(&None, &[], 5);
    }

    #[test]
    fn random_trees_and_early_stop() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..2_000 {
            let mut value = -1;
            let values: Vec<i32> = (0..1 + next(24))
                .map(|_| {
                    value += 1 + next(50) as i32;
                    value
                })
                .collect();
            let tree = build(&values, &mut next);
            // I kad se stane na pola, i kad se ne uzme ništa.
            for limit in [0, 1, next(values.len() + 1), values.len(), 99] {
                check_first(&tree, &values, limit);
            }
        }
    }

    #[test]
    fn largest_chains() {
        // Najdublje što zadatak dozvoljava. Rekurzija u all_first traži veći
        // stek od onog koji test dobije, a from_root bi na lancu ulevo imao
        // oko 5 milijardi koraka, pa su ova dva na manjem lancu.
        for to_left in [true, false] {
            for (name, run) in SOLUTIONS {
                let heavy = name == "all_first" || name == "from_root";
                let n = if heavy { 2_000 } else { 100_000 };
                let tree = chain(n, to_left);
                let mut out = Vec::new();
                run(tree.clone(), n as usize, &mut out);
                assert_eq!(out, (0..n).collect::<Vec<_>>(), "{name}");
                dismantle(tree);
            }
        }
    }

    #[test]
    fn works_with_standard_adapters() {
        let values = [8, 4, 20, 2, 7, 15, 25].map(Some);
        let mut iterator = left_path::BSTIterator::new(tree_from(&values));
        let first: Vec<i32> = iterator.by_ref().take(2).collect();
        assert_eq!(first, [2, 4]);
        // Ostatak se nastavlja odatle gde je take stao.
        let mut rest = Vec::new();
        for value in iterator {
            rest.push(value);
        }
        assert_eq!(rest, [7, 8, 15, 20, 25]);
    }
}
