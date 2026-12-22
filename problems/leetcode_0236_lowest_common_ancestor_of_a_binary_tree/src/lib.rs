//! LeetCode 236: Lowest Common Ancestor of a Binary Tree.
//! https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/
//!
//! U binarnom stablu bez ikakvog poretka nađi najniži čvor ispod kog su i p
//! i q. Čvor se računa kao predak samom sebi. Čvorova je od 2 do 10⁵,
//! vrednosti su od -10⁹ do 10⁹ i sve su različite, p i q su različiti i oba
//! su u stablu.

pub mod one_path;
pub mod parent_map;
pub mod two_reports;

use leetcode_types::Tree;

pub type Solver = fn(Tree, Tree, Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("two_reports", two_reports::lowest_common_ancestor),
    ("parent_map", parent_map::lowest_common_ancestor),
    ("one_path", one_path::lowest_common_ancestor),
];

/// Van zadatka: stablo u kom se vrednosti ponavljaju. Vrednost tada ne kaže
/// koji je čvor u pitanju, pa se poredi da li je to isti čvor u memoriji.
/// Oblik je isti kao `two_reports`.
pub mod by_identity {
    use leetcode_types::{Tree, TreeNode};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    pub fn lowest_common_ancestor(spot: &Tree, p: &Node, q: &Node) -> Tree {
        let node = spot.as_ref()?;
        if Rc::ptr_eq(node, p) || Rc::ptr_eq(node, q) {
            return Some(Rc::clone(node));
        }
        let inner = node.borrow();
        match (
            lowest_common_ancestor(&inner.left, p, q),
            lowest_common_ancestor(&inner.right, p, q),
        ) {
            (Some(_), Some(_)) => Some(Rc::clone(node)),
            (found, None) | (None, found) => found,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Svi čvorovi, roditelj pre dece. Bez rekurzije, zbog lanca.
    fn nodes(tree: &Tree) -> Vec<Node> {
        let mut waiting: Vec<Node> = tree.iter().cloned().collect();
        let mut out = Vec::new();
        while let Some(node) = waiting.pop() {
            waiting.extend(node.borrow().right.clone());
            waiting.extend(node.borrow().left.clone());
            out.push(node);
        }
        out
    }

    /// Odgovor mora da bude baš taj čvor, a ne neki sa istom vrednošću.
    /// Proverava oba redosleda, i da niko ne zadrži vezu ka stablu.
    fn check(tree: &Tree, p: &Node, q: &Node, expected: &Node) {
        let owners = Rc::strong_count(expected);
        for (name, solve) in SOLUTIONS {
            for (p, q) in [(p, q), (q, p)] {
                let got = solve(tree.clone(), Some(p.clone()), Some(q.clone()));
                let got = got.expect("odgovor uvek postoji");
                let (a, b) = (p.borrow().val, q.borrow().val);
                assert!(Rc::ptr_eq(&got, expected), "{name}: p = {a}, q = {b}");
            }
            assert_eq!(Rc::strong_count(expected), owners, "{name}: višak veza");
        }
        let got = by_identity::lowest_common_ancestor(tree, p, q);
        assert!(Rc::ptr_eq(&got.expect("odgovor"), expected), "by_identity");
    }

    fn check_values(values: &[Option<i32>], p: i32, q: i32, expected: i32) {
        let tree = tree_from(values);
        let all = nodes(&tree);
        let find = |val| all.iter().find(|n| n.borrow().val == val).expect("čvor");
        check(&tree, find(p), find(q), find(expected));
        assert_eq!(tree_to_vec(&tree), values);
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        let wide = [
            s(3),
            s(5),
            s(1),
            s(6),
            s(2),
            s(0),
            s(8),
            None,
            None,
            s(7),
            s(4),
        ];
        check_values(&wide, 5, 1, 3);
        check_values(&wide, 5, 4, 5);
        check_values(&[s(1), s(2)], 1, 2, 1);
    }

    #[test]
    fn edges() {
        let s = Some;
        check_values(&[s(1), None, s(2)], 1, 2, 1);
        check_values(
            &[s(0), s(1_000_000_000), s(-1_000_000_000)],
            -1_000_000_000,
            1_000_000_000,
            0,
        );
        // Drugi je odmah desno od prvog, a ispod istog roditelja.
        check_values(&[s(9), s(4), None, s(7), s(1)], 7, 1, 4);
    }

    /// Dve sedmice: tražena je ona ispod dvojke. Rešenje po vrednosti bi
    /// stalo već kod prve.
    #[test]
    fn equal_values_are_not_the_same_node() {
        let s = Some;
        let tree = tree_from(&[s(1), s(7), s(2), None, None, s(7), s(3)]);
        let all = nodes(&tree);
        let (first, two, second, three) = (&all[1], &all[2], &all[3], &all[4]);
        assert_eq!(first.borrow().val, second.borrow().val);
        let got = by_identity::lowest_common_ancestor(&tree, second, three);
        assert!(Rc::ptr_eq(&got.expect("odgovor"), two));
        let by_value = two_reports::lowest_common_ancestor(
            tree.clone(),
            Some(second.clone()),
            Some(three.clone()),
        );
        assert!(Rc::ptr_eq(&by_value.expect("odgovor"), &all[0]));
        // Ni == ne pomaže: poredi sadržaj, i to celog podstabla.
        assert!(first == second && !Rc::ptr_eq(first, second));
    }

    /// Svaki par na nasumičnim stablima. Očekivano se računa iz niza
    /// roditelja, koji rešenja ne vide.
    #[test]
    fn every_pair_on_random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..300 {
            let n = 2 + next(16);
            // Umnožak neparnog broja po modulu 2¹⁰ ne ponavlja vrednosti.
            let shift = next(1024) as i32;
            let all: Vec<Node> = (0..n as i32)
                .map(|i| Rc::new(RefCell::new(TreeNode::new((i * 389 + shift) % 1024 - 512))))
                .collect();
            let mut parent = vec![usize::MAX; n];
            for i in 1..n {
                // Nasumičan raniji čvor sa slobodnim mestom.
                while parent[i] == usize::MAX {
                    let up = next(i);
                    let mut node = all[up].borrow_mut();
                    let spot = if next(2) == 0 {
                        &mut node.left
                    } else {
                        &mut node.right
                    };
                    if spot.is_none() {
                        *spot = Some(all[i].clone());
                        parent[i] = up;
                    }
                }
            }
            let chain = |from: usize| {
                let up = |&i: &usize| (i != 0).then(|| parent[i]);
                std::iter::successors(Some(from), up).collect::<Vec<_>>()
            };
            let tree = Some(all[0].clone());
            for i in 0..n {
                for j in i + 1..n {
                    let above = chain(i);
                    let found = chain(j).into_iter().find(|k| above.contains(k));
                    check(&tree, &all[i], &all[j], &all[found.expect("bar koren")]);
                }
            }
        }
    }

    /// 10⁵ nivoa je najdublje što zadatak dozvoljava. `two_reports` (i
    /// oslobađanje stabla) je rekurzivno, pa treba nit sa više steka.
    #[test]
    fn largest_chain() {
        fn run() {
            let n = 100_000;
            let tree = (0..n).rev().fold(None, |below, val| {
                let mut node = TreeNode::new(val);
                if val % 2 == 0 {
                    node.right = below;
                } else {
                    node.left = below;
                }
                Some(Rc::new(RefCell::new(node)))
            });
            let all = nodes(&tree);
            for (p, q) in [(0, 99_999), (99_998, 99_999), (50_000, 70_000)] {
                check(&tree, &all[p], &all[q], &all[p]);
            }
        }
        let big = std::thread::Builder::new().stack_size(512 << 20);
        big.spawn(run).expect("nit").join().expect("provera");
    }
}
