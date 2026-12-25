//! LeetCode 314: Binary Tree Vertical Order Traversal.
//! https://leetcode.com/problems/binary-tree-vertical-order-traversal/
//!
//! Koren je u koloni 0, levo dete u koloni za jedan manjoj, a desno u za
//! jedan većoj. Vrati vrednosti po kolonama, sleva nadesno; u koloni odozgo
//! nadole, a na istoj dubini sleva nadesno. Čvorova je od 0 do 100, a
//! vrednosti su od −100 do 100 i smeju da se ponavljaju.

pub mod column_map;
pub mod count_first;
pub mod sort_all;
pub mod two_ends;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("sort_all", sort_all::vertical_order),
    ("column_map", column_map::vertical_order),
    ("two_ends", two_ends::vertical_order),
    ("count_first", count_first::vertical_order),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    const NULL: Option<i32> = None;

    fn check(tree: &Tree, expected: &[Vec<i32>]) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    fn check_values(values: &[Option<i32>], expected: &[&[i32]]) {
        let expected: Vec<Vec<i32>> = expected.iter().map(|c| c.to_vec()).collect();
        check(&tree_from(values), &expected);
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check_values(
            &[s(3), s(9), s(20), NULL, NULL, s(15), s(7)],
            &[&[9], &[3, 15], &[20], &[7]],
        );
        check_values(
            &[s(3), s(9), s(8), s(4), s(0), s(1), s(7)],
            &[&[4], &[9], &[3, 0, 1], &[8], &[7]],
        );
        let mut values = vec![s(3), s(9), s(8), s(4), s(0), s(1), s(7)];
        values.extend([NULL, NULL, NULL, s(2), s(5)]);
        check_values(&values, &[&[4], &[9, 5], &[3, 0, 1], &[8, 2], &[7]]);
        check_values(&[], &[]);
    }

    #[test]
    fn edges() {
        let s = Some;
        check_values(&[s(-100)], &[&[-100]]);
        // Ista kolona i ista dubina: manja vrednost je desno i ostaje druga.
        check_values(
            &[s(1), s(2), s(3), NULL, s(9), s(4)],
            &[&[2], &[1, 9, 4], &[3]],
        );
        // Jednake vrednosti se ne spajaju.
        check_values(
            &[s(5), s(5), s(5), NULL, s(5), s(5)],
            &[&[5], &[5; 3], &[5]],
        );
        // Cik-cak: samo dve kolone, a čvor sa dna leve grane je ispod korena.
        check_values(&[s(1), s(2), NULL, NULL, s(3), s(4)], &[&[2, 4], &[1, 3]]);
        // Leva grana skreće desno preko korena. U dubinu bi 7 došlo pre 3.
        let mut values = vec![s(1), s(2), s(3), NULL, s(5), NULL, NULL];
        values.extend([NULL, s(6), NULL, s(7)]);
        check_values(&values, &[&[2], &[1, 5], &[3, 6], &[7]]);
    }

    #[test]
    fn chains() {
        // 100 čvorova je najviše što zadatak dozvoljava; 2.000 je rezerva.
        for n in [100, 2_000] {
            for to_left in [true, false] {
                let tree = (0..n).rev().fold(None, |below, val| {
                    let mut node = TreeNode::new(val);
                    if to_left {
                        node.left = below;
                    } else {
                        node.right = below;
                    }
                    Some(Rc::new(RefCell::new(node)))
                });
                let mut expected: Vec<Vec<i32>> = (0..n).map(|val| vec![val]).collect();
                if to_left {
                    expected.reverse();
                }
                check(&tree, &expected);
            }
        }
    }

    /// Nasumičan oblik. Uz stablo se beleže kolona, dubina, put od korena
    /// (0 levo, 1 desno) i vrednost svakog čvora.
    fn grow(
        n: usize,
        col: i32,
        path: &mut Vec<u8>,
        next: &mut impl FnMut(usize) -> usize,
        seen: &mut Vec<(i32, usize, Vec<u8>, i32)>,
    ) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(21) as i32 - 10);
        seen.push((col, path.len(), path.clone(), node.val));
        path.push(0);
        node.left = grow(left, col - 1, path, next, seen);
        path.pop();
        path.push(1);
        node.right = grow(n - 1 - left, col + 1, path, next, seen);
        path.pop();
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn random_against_paths() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..3_000 {
            let mut seen = Vec::new();
            let n = next(101);
            let tree = grow(n, 0, &mut Vec::new(), &mut next, &mut seen);
            // Na istoj dubini je levlji onaj čiji je put po abecedi manji.
            // Zato je ceo zapis ključ, i ne zavisi ni od jednog obilaska.
            seen.sort();
            let mut expected: Vec<(i32, Vec<i32>)> = Vec::new();
            for (col, _, _, val) in seen {
                match expected.last_mut() {
                    Some((last, column)) if *last == col => column.push(val),
                    _ => expected.push((col, vec![val])),
                }
            }
            let expected: Vec<Vec<i32>> = expected.into_iter().map(|c| c.1).collect();
            check(&tree, &expected);
        }
    }
}
