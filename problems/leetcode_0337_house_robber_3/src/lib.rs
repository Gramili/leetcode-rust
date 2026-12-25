//! LeetCode 337: House Robber III.
//! https://leetcode.com/problems/house-robber-iii/
//!
//! Kuće su čvorovi binarnog stabla, a u svakoj je neki iznos. Kuća i njeno
//! dete ne smeju obe da budu uzete. Vrati najveći zbir. Stablo ima od 1 do
//! 10^4 čvorova, a iznosi su od 0 do 10^4.

pub mod backward;
pub mod every_plan;
pub mod memo;
pub mod surplus;
pub mod two_sums;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("every_plan", every_plan::rob),
    ("memo", memo::rob),
    ("two_sums", two_sums::rob),
    ("surplus", surplus::rob),
    ("backward", backward::rob),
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

    /// Prazno mesto u zapisu po nivoima; iznosi nikad nisu negativni.
    const X: i32 = -1;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Provera bez koda iz rešenja: svi podskupovi čvorova kao bitovi broja.
    fn slow(tree: &Tree) -> i32 {
        fn collect(spot: &Tree, parent: Option<usize>, out: &mut Vec<(i32, Option<usize>)>) {
            let Some(node) = spot else { return };
            let me = out.len();
            out.push((node.borrow().val, parent));
            collect(&node.borrow().left, Some(me), out);
            collect(&node.borrow().right, Some(me), out);
        }
        let mut nodes = Vec::new();
        collect(tree, None, &mut nodes);
        let sum = |set: u32| {
            let mut total = 0;
            for (i, &(val, parent)) in nodes.iter().enumerate() {
                if set >> i & 1 == 1 {
                    if parent.is_some_and(|p| set >> p & 1 == 1) {
                        return 0;
                    }
                    total += val;
                }
            }
            total
        };
        (0..1_u32 << nodes.len()).map(sum).max().unwrap()
    }

    /// Nasumično stablo sa tačno `n` čvorova.
    fn grow(n: usize, values: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(values + 1) as i32);
        node.left = grow(left, values, next);
        node.right = grow(n - 1 - left, values, next);
        Some(Rc::new(RefCell::new(node)))
    }

    /// Lanac od n čvorova; `val(i)` je iznos, a `left(i)` strana deteta.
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

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    /// Oslobađanje dugog lanca je i samo rekurzivno, a nit testa ima samo
    /// 2 MB steka, pa duboka stabla idu u nit sa većim.
    fn with_big_stack(work: fn()) {
        let big = std::thread::Builder::new().stack_size(512 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[3, 2, 3, X, 3, X, 1]), 7);
        check(&tree(&[3, 4, 5, 1, 3, X, 1]), 9);
    }

    #[test]
    fn small_and_zero() {
        check(&None, 0);
        check(&tree(&[7]), 7);
        check(&tree(&[0]), 0);
        check(&tree(&[4, 1]), 4);
        check(&tree(&[4, X, 9]), 9);
        check(&tree(&[4, 2, 2]), 4);
        check(&tree(&[0, 0, 0, 0, 0]), 0);
    }

    /// Ni svaki drugi nivo, ni najveća kuća prva ne daju najbolji zbir.
    #[test]
    fn shortcuts_fail() {
        // Između dve uzete kuće su dve preskočene.
        check(&tree(&[4, 1, X, 2, X, 3]), 7);
        // Najveća je 5, a njeni susedi zajedno vrede 7.
        check(&tree(&[4, 5, X, 3]), 7);
    }

    /// Kod lanca je ovo zadatak 198, pa je uzor račun nad nizom.
    #[test]
    fn chain_is_a_street() {
        let mut next = random();
        for n in 1..=24 {
            let vals: Vec<i32> = (0..n).map(|_| next(401) as i32).collect();
            let street = vals.iter().fold((0, 0), |(a, b), &v| (b, b.max(a + v))).1;
            check(&chain(n, |i| vals[i], |i| i % 3 == 0), street);
        }
    }

    /// Najdublje i najšire dozvoljeno stablo. Rešenje bez pamćenja na dugom
    /// lancu ne bi završilo, pa ga tu nema.
    #[test]
    fn largest_allowed() {
        with_big_stack(|| {
            let linear = &SOLUTIONS[1..];
            check_only(&chain(10_000, |_| 10_000, |_| true), 50_000_000, linear);
            check_only(
                &chain(9_999, |_| 10_000, |i| i % 2 == 0),
                50_000_000,
                linear,
            );
            check_only(&chain(10_000, |_| 0, |_| false), 0, linear);
        });
        let full = tree(&[10_000; 10_000]);
        check(&full, most_in_full(10_000) * 10_000);
    }

    /// Najviše nepovezanih čvorova potpunog stabla: uzmi list, izbaci mu
    /// roditelja, i tako redom od dna. Za jednake iznose je to najbolje.
    fn most_in_full(n: usize) -> i32 {
        let mut blocked = vec![false; n + 1];
        let mut count = 0;
        for i in (1..=n).rev() {
            if !blocked[i] {
                count += 1;
                blocked[i / 2] = true;
            }
        }
        count
    }

    #[test]
    fn random_small_against_all_subsets() {
        let mut next = random();
        for _ in 0..3_000 {
            let (n, values) = (1 + next(12), [1, 5, 10_000][next(3)]);
            let tree = grow(n, values, &mut next);
            check(&tree, slow(&tree));
        }
    }

    #[test]
    fn random_large_agree() {
        with_big_stack(|| {
            let mut next = random();
            for round in 0..60 {
                let n = if round < 5 { 10_000 } else { 1 + next(2_000) };
                let tree = grow(n, 10_000, &mut next);
                check_only(&tree, two_sums::rob(tree.clone()), &SOLUTIONS[1..]);
            }
        });
    }
}
