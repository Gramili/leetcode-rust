//! LeetCode 101: Symmetric Tree.
//! https://leetcode.com/problems/symmetric-tree/
//!
//! Da li je binarno stablo samo sebi ogledalo? Ima od 1 do 1000 čvorova.

pub mod flipped_copy;
pub mod level_by_level;
pub mod pair_stack;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("flipped_copy", flipped_copy::is_symmetric),
    ("level_by_level", level_by_level::is_symmetric),
    ("pair_stack", pair_stack::is_symmetric),
    ("recursive", recursive::is_symmetric),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::BTreeMap;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: bool) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Zapis po nivoima, gde je -1 prazno mesto.
    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != -1).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Svi čvorovi kao putevi od korena ("" je koren, "L" levo dete), sa
    /// vrednostima. Provera radi samo nad njima, bez koda iz rešenja.
    fn paths(tree: &Tree, path: String, out: &mut BTreeMap<String, i32>) {
        if let Some(node) = tree {
            let node = node.borrow();
            paths(&node.left, format!("{path}L"), out);
            paths(&node.right, format!("{path}R"), out);
            out.insert(path, node.val);
        }
    }

    /// Nasumično stablo sa najviše `n` čvorova i `depth` nivoa.
    fn grow(n: usize, depth: usize, values: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 || depth == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(values) as i32);
        node.left = grow(left, depth - 1, values, next);
        node.right = grow(n - 1 - left, depth - 1, values, next);
        Some(Rc::new(RefCell::new(node)))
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

    /// Lanac od n čvorova; `left(i)` bira stranu na kojoj visi dete čvora i.
    fn chain(n: usize, left: impl Fn(usize) -> bool) -> Tree {
        (0..n).rev().fold(None, |child, i| {
            let mut node = TreeNode::new(0);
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
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[1, 2, 2, 3, 4, 4, 3]), true);
        check(&tree(&[1, 2, 2, -1, 3, -1, 3]), false);
    }

    #[test]
    fn small_cases() {
        check(&None, true);
        check(&tree(&[7]), true);
        check(&tree(&[1, 2]), false);
        check(&tree(&[1, -1, 2]), false);
        check(&tree(&[1, 2, 3]), false);
    }

    /// Obilazak levo, čvor, desno je ovde 2 2 1 2 2, isti u oba smera, a
    /// stablo ipak nije simetrično.
    #[test]
    fn palindrome_is_not_enough() {
        check(&tree(&[1, 2, 2, 2, -1, 2]), false);
        // Isti red vrednosti kad se prazna mesta preskoče.
        check(&tree(&[1, 2, 2, 3, 4, 4, 3, -1, -1, 5, -1, 5]), false);
        check(&tree(&[1, 2, 2, 3, 4, 4, 3, -1, -1, 5, -1, -1, 5]), true);
    }

    /// Leva strana se podudara sa desnom, ali nije okrenuta.
    #[test]
    fn equal_sides_are_not_mirrored() {
        check(&tree(&[1, 2, 2, 3, 4, 3, 4]), false);
    }

    /// Koren sa dva lanca od po `n` čvorova.
    fn two_chains(n: usize, right: impl Fn(usize) -> bool) -> Tree {
        let mut root = TreeNode::new(0);
        root.left = chain(n, |i| i % 2 == 0);
        root.right = chain(n, right);
        Some(Rc::new(RefCell::new(root)))
    }

    #[test]
    fn deepest_allowed() {
        with_big_stack(|| {
            check(&two_chains(499, |i| i % 2 == 1), true);
            check(&two_chains(499, |i| i % 2 == 0), false);
            // Razlika je tek u poslednjem čvoru.
            check(&two_chains(499, |i| (i % 2 == 1) != (i == 497)), false);
            check(&chain(1_000, |i| i % 3 == 0), false);
        });
    }

    #[test]
    fn random_trees() {
        let mut next = random();
        let mut symmetric = 0;
        for round in 0..6_000 {
            let side = grow(next(6), 4, 2, &mut next);
            let other = match round % 3 {
                0 => grow(next(6), 4, 2, &mut next),
                _ => flip(&side),
            };
            if round % 3 == 2
                && let Some(node) = &other
            {
                node.borrow_mut().val ^= next(2) as i32;
            }
            let mut root = TreeNode::new(0);
            (root.left, root.right) = (side, other);
            let root = Some(Rc::new(RefCell::new(root)));
            let (mut found, mut turned) = (BTreeMap::new(), BTreeMap::new());
            paths(&root, String::new(), &mut found);
            for (path, val) in &found {
                let swap = |c| if c == 'L' { 'R' } else { 'L' };
                turned.insert(path.chars().map(swap).collect::<String>(), *val);
            }
            symmetric += usize::from(found == turned);
            check(&root, found == turned);
        }
        assert!((1_000..5_000).contains(&symmetric), "{symmetric}");
    }

    fn flip(tree: &Tree) -> Tree {
        let node = tree.as_ref()?.borrow();
        let mut copy = TreeNode::new(node.val);
        (copy.left, copy.right) = (flip(&node.right), flip(&node.left));
        Some(Rc::new(RefCell::new(copy)))
    }
}
