//! LeetCode 95: Unique Binary Search Trees II.
//! https://leetcode.com/problems/unique-binary-search-trees-ii/
//!
//! Sva različita stabla pretrage sa brojevima od 1 do n.

pub mod by_count;
pub mod insert_largest;
pub mod range_recursion;
pub mod shared_ranges;

use leetcode_types::Tree;

pub type Solver = fn(i32) -> Vec<Tree>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("range_recursion", range_recursion::generate_trees),
    ("by_count", by_count::generate_trees),
    ("insert_largest", insert_largest::generate_trees),
    ("shared_ranges", shared_ranges::generate_trees),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{tree_from, tree_to_vec};
    use std::collections::{HashMap, HashSet};
    use std::rc::Rc;

    type Flat = Vec<Option<i32>>;

    /// Redosled stabala u rezultatu nije propisan.
    fn normal(trees: &[Tree]) -> Vec<Flat> {
        let mut flat: Vec<Flat> = trees.iter().map(tree_to_vec).collect();
        flat.sort_unstable();
        flat
    }

    fn inorder(tree: &Tree, out: &mut Vec<i32>) {
        if let Some(node) = tree {
            let node = node.borrow();
            inorder(&node.left, out);
            out.push(node.val);
            inorder(&node.right, out);
        }
    }

    /// Koliko puta se svaki čvor sreće u celom rezultatu, po adresi.
    fn visits(tree: &Tree, seen: &mut HashMap<usize, usize>) {
        if let Some(node) = tree {
            *seen.entry(Rc::as_ptr(node) as usize).or_default() += 1;
            visits(&node.borrow().left, seen);
            visits(&node.borrow().right, seen);
        }
    }

    #[test]
    fn leetcode_examples() {
        let expected = [
            vec![Some(1), None, Some(2), None, Some(3)],
            vec![Some(1), None, Some(3), Some(2)],
            vec![Some(2), Some(1), Some(3)],
            vec![Some(3), Some(1), None, None, Some(2)],
            vec![Some(3), Some(2), None, Some(1)],
        ];
        for (name, solve) in SOLUTIONS {
            assert_eq!(normal(&solve(3)), expected, "{name}");
            assert_eq!(normal(&solve(1)), [[Some(1)]], "{name}");
        }
    }

    /// Tačan broj, sva različita, i svako je stablo pretrage. Pošto stabala
    /// nema više od Katalanovog broja, to znači da nijedno ne nedostaje.
    #[test]
    fn every_allowed_n() {
        for (n, count) in [1, 2, 5, 14, 42, 132, 429, 1430, 4862].iter().enumerate() {
            let n = n as i32 + 1;
            for (name, solve) in SOLUTIONS {
                let trees = solve(n);
                assert_eq!(trees.len(), *count, "{name}: {n}");
                let different: HashSet<Flat> = normal(&trees).into_iter().collect();
                assert_eq!(different.len(), *count, "{name}: {n}");
                for tree in &trees {
                    let mut order = Vec::new();
                    inorder(tree, &mut order);
                    assert!(order.iter().copied().eq(1..=n), "{name}: {order:?}");
                }
            }
        }
    }

    /// Dva rešenja prave odvojena stabla, a dva dele čvorove.
    #[test]
    fn shared_nodes() {
        for (name, solve) in SOLUTIONS {
            let trees = solve(8);
            let mut seen = HashMap::new();
            trees.iter().for_each(|tree| visits(tree, &mut seen));
            let apart = seen.values().all(|&times| times == 1);
            let copies = matches!(name, "by_count" | "insert_largest");
            assert_eq!(apart, copies, "{name}");
            assert_eq!(seen.values().sum::<usize>(), 8 * 1430, "{name}");
            if copies {
                assert_eq!(seen.len(), 8 * 1430, "{name}");
            } else {
                assert!(seen.len() < 8 * 1430, "{name}");
            }
        }
    }

    /// Posledica deljenja: izmena u jednom stablu vidi se i u drugom.
    #[test]
    fn change_leaks_only_when_shared() {
        for (name, solve) in SOLUTIONS {
            let trees = solve(4);
            let before = normal(&trees);
            let wanted = tree_to_vec(&tree_from(&[
                Some(1),
                None,
                Some(2),
                None,
                Some(3),
                None,
                Some(4),
            ]));
            let first = trees.iter().find(|t| tree_to_vec(t) == wanted).unwrap();
            // Desno dete korena 1 promenimo u 99.
            let child = first.as_ref().unwrap().borrow().right.clone().unwrap();
            child.borrow_mut().val = 99;
            let changed = normal(&trees)
                .iter()
                .filter(|t| !before.contains(t))
                .count();
            assert!(changed >= 1);
            if matches!(name, "by_count" | "insert_largest") {
                assert_eq!(changed, 1, "{name}");
            }
        }
        // Najmanji primer: dva stabla sa istim listom.
        let trees = shared_ranges::generate_trees(4);
        let mut seen = HashMap::new();
        trees.iter().for_each(|tree| visits(tree, &mut seen));
        assert!(seen.values().any(|&times| times > 1));
    }
}
