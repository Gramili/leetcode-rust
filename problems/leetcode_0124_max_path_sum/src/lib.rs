//! LeetCode 124: Binary Tree Maximum Path Sum.
//! https://leetcode.com/problems/binary-tree-maximum-path-sum/
//!
//! Put u stablu je niz čvorova u kom su susedni povezani, a nijedan čvor se
//! ne ponavlja. Ne mora da prođe kroz koren. Vrati najveći zbir vrednosti
//! na nekom nepraznom putu. Stablo ima od 1 do 30.000 čvorova, a vrednosti
//! su od -1000 do 1000.

pub mod every_top;
pub mod levels_backward;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("every_top", every_top::max_path_sum),
    ("levels_backward", levels_backward::max_path_sum),
    ("recursive", recursive::max_path_sum),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: i32) {
        check_only(tree, expected, &SOLUTIONS);
    }

    fn check_only(tree: &Tree, expected: i32, solutions: &[(&str, Solver)]) {
        let before = tree_to_vec(tree);
        for &(name, solve) in solutions {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Prazno mesto u zapisu po nivoima; obične vrednosti su do 1000.
    const X: i32 = i32::MAX;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Provera bez koda iz rešenja: čvorovi i veze kao graf, pa iz svakog
    /// čvora obilazak svih puteva koji iz njega kreću.
    fn slow(tree: &Tree) -> i32 {
        fn collect(
            spot: &Tree,
            parent: Option<usize>,
            vals: &mut Vec<i32>,
            edges: &mut Vec<Vec<usize>>,
        ) {
            let Some(node) = spot else { return };
            let me = vals.len();
            vals.push(node.borrow().val);
            edges.push(Vec::new());
            if let Some(p) = parent {
                edges[p].push(me);
                edges[me].push(p);
            }
            collect(&node.borrow().left, Some(me), vals, edges);
            collect(&node.borrow().right, Some(me), vals, edges);
        }
        fn walk(at: usize, from: usize, sum: i32, vals: &[i32], edges: &[Vec<usize>]) -> i32 {
            let sum = sum + vals[at];
            let further = edges[at].iter().filter(|&&next| next != from);
            further
                .map(|&next| walk(next, at, sum, vals, edges))
                .fold(sum, i32::max)
        }
        let (mut vals, mut edges) = (Vec::new(), Vec::new());
        collect(tree, None, &mut vals, &mut edges);
        (0..vals.len())
            .map(|start| walk(start, usize::MAX, 0, &vals, &edges))
            .max()
            .unwrap()
    }

    /// Nasumično stablo sa najviše `n` čvorova; vrednosti su oko nule.
    fn grow(n: usize, values: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(2 * values + 1) as i32 - values as i32);
        node.left = grow(left, values, next);
        node.right = grow(n - 1 - left, values, next);
        Some(Rc::new(RefCell::new(node)))
    }

    /// Lanac od n čvorova; `val(i)` je vrednost, a `left(i)` strana deteta.
    fn chain(n: usize, val: impl Fn(usize) -> i32, left: impl Fn(usize) -> bool) -> Tree {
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

    /// Oslobađanje dugog lanca je i samo rekurzivno, a nit testa ima samo
    /// 2 MB steka, pa duboka stabla idu u nit sa većim.
    fn with_big_stack(work: fn()) {
        let big = std::thread::Builder::new().stack_size(512 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[1, 2, 3]), 6);
        check(&tree(&[-10, 9, 20, X, X, 15, 7]), 42);
    }

    /// Put ne sme da bude prazan, pa ni zbir 0 nije dozvoljen odgovor.
    #[test]
    fn all_negative() {
        check(&tree(&[-3]), -3);
        check(&tree(&[-2, -1]), -1);
        check(&tree(&[-1, -2, -3]), -1);
        check(&tree(&[-5, -4, -6, -7, -1]), -1);
        check(&tree(&[-1000]), -1000);
    }

    /// Najbolji put se savija ispod korena, ili ne prolazi kroz njega.
    #[test]
    fn path_away_from_root() {
        check(&tree(&[-100, 5, X, 3, 4]), 12);
        check(&tree(&[2, -1]), 2);
        check(&tree(&[1, -2, 3]), 4);
        check(&tree(&[5, 4, 8, 11, X, 13, 4, 7, 2, X, X, X, 1]), 48);
        // Put se ne sme račvati: 10 + 10 + 10 bi tražilo tri kraka.
        check(&tree(&[10, 10, X, 10, 10]), 30);
        check(&tree(&[0]), 0);
    }

    /// Grubu silu lanac od 30.000 čvorova bez optimizacije drži minut, pa
    /// ona dobija kraći lanac. Ostala rešenja dobijaju najduži dozvoljen.
    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            let linear = &SOLUTIONS[1..];
            check_only(&chain(30_000, |_| 1_000, |_| true), 30_000_000, linear);
            check_only(&chain(30_000, |_| -1_000, |i| i % 2 == 0), -1_000, linear);
            // Pozitivni na krajevima, ali sredina sve pokvari.
            let val = |i: usize| if (10..29_990).contains(&i) { -1 } else { 1_000 };
            check_only(&chain(30_000, val, |i| i % 3 == 0), 10_000, linear);
            check(&chain(2_000, |_| 1_000, |i| i % 2 == 0), 2_000_000);
            let val = |i: usize| if (10..1_990).contains(&i) { -1 } else { 1_000 };
            // Ovde je sredina kratka, pa se isplati preći je: 20.000 − 1980.
            check(&chain(2_000, val, |_| false), 18_020);
        });
    }

    #[test]
    fn widest_allowed() {
        // 15 nivoa, a i desno podstablo korena dopire do poslednjeg.
        check(&tree(&[1_000; 30_000]), 1_000 * 29);
        check(&tree(&[-7; 30_000]), -7);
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
        for round in 0..5_000 {
            let n = if round < 10 { 120 } else { 1 + next(15) };
            let values = 1 + next(20);
            let tree = grow(n, values, &mut next);
            check(&tree, slow(&tree));
        }
    }
}
