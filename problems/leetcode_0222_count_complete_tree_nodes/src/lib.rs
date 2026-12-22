//! LeetCode 222: Count Complete Tree Nodes.
//! https://leetcode.com/problems/count-complete-tree-nodes/
//!
//! Vrati broj čvorova potpunog binarnog stabla: svi nivoi su puni, osim
//! možda poslednjeg, a on je popunjen sleva. Čvorova je od 0 do 5·10⁴,
//! vrednosti su od 0 do 5·10⁴. Traži se manje od O(n) vremena.

pub mod compare_heights;
pub mod full_walk;
pub mod last_level_search;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("full_walk", full_walk::count_nodes),
    ("compare_heights", compare_heights::count_nodes),
    ("last_level_search", last_level_search::count_nodes),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{tree_from, tree_to_vec};
    use std::rc::Rc;

    /// Zapis po nivoima bez ijednog null je tačno potpuno stablo.
    fn complete(n: i32) -> Tree {
        tree_from(&(0..n).map(Some).collect::<Vec<_>>())
    }

    fn check(n: i32) {
        let tree = complete(n);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), n, "{name}: n = {n}");
            if let Some(root) = &tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
        assert_eq!(tree_to_vec(&tree).len(), n as usize, "stablo je promenjeno");
    }

    #[test]
    fn leetcode_examples() {
        check(6);
        check(0);
        check(1);
    }

    /// Svaka popunjenost poslednjeg nivoa za stabla do 11 nivoa. Tu su i
    /// sve ivice: jedan čvor na dnu, tačno pola, jedan manje od punog, puno.
    #[test]
    fn every_size() {
        for n in 0..=2_100 {
            check(n);
        }
    }

    #[test]
    fn largest_and_powers_of_two() {
        for n in [4_095, 4_096, 32_767, 32_768, 49_151, 49_152, 50_000] {
            check(n);
        }
    }

    #[test]
    fn equal_values() {
        let tree = tree_from(&[Some(5); 12]);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), 12, "{name}");
        }
    }

    /// Kad stablo nije potpuno, samo obilazak daje tačan broj. Ovo nije
    /// greška rešenja, nego pretpostavka bez koje ona ne važe.
    #[test]
    fn shortcuts_need_a_complete_tree() {
        let s = Some;
        let tree = tree_from(&[s(1), s(2), s(3), None, s(4), s(5)]);
        assert_eq!(full_walk::count_nodes(tree.clone()), 5);
        assert_eq!(compare_heights::count_nodes(tree.clone()), 6);
        assert_eq!(last_level_search::count_nodes(tree), 3);
    }
}
