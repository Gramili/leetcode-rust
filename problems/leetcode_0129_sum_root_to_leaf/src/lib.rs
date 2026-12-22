//! LeetCode 129: Sum Root to Leaf Numbers.
//! https://leetcode.com/problems/sum-root-to-leaf-numbers/
//!
//! Svaki čvor ima cifru od 0 do 9, a put od korena do lista čita se kao
//! broj. Vrati zbir tih brojeva za sve listove. Stablo ima od 1 do 1000
//! čvorova, dubina je najviše 10, a odgovor staje u 32-bitni broj.

pub mod from_leaves;
pub mod morris;
pub mod number_stack;
pub mod recursive;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("from_leaves", from_leaves::sum_numbers),
    ("number_stack", number_stack::sum_numbers),
    ("morris", morris::sum_numbers),
    ("recursive", recursive::sum_numbers),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Sva rešenja daju isti odgovor i ne ostavljaju trag u stablu.
    fn check(tree: &Tree, expected: i32) {
        let before = tree_to_vec(tree);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tree.clone()), expected, "{name}: {before:?}");
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            if let Some(root) = tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Prazno mesto u zapisu po nivoima; cifre su od 0 do 9.
    const X: i32 = -1;

    fn tree(values: &[i32]) -> Tree {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != X).then_some(x)).collect();
        tree_from(&spots)
    }

    /// Provera bez koda iz rešenja: svaki list kao tekst cifara, pa parse.
    fn slow(tree: &Tree) -> i64 {
        fn walk(spot: &Tree, text: String, out: &mut Vec<String>) {
            let Some(node) = spot else { return };
            let node = node.borrow();
            let text = format!("{text}{}", node.val);
            if node.left.is_none() && node.right.is_none() {
                out.push(text);
            } else {
                walk(&node.left, text.clone(), out);
                walk(&node.right, text, out);
            }
        }
        let mut all = Vec::new();
        walk(tree, String::new(), &mut all);
        all.iter().map(|t| t.parse::<i64>().unwrap()).sum()
    }

    /// Nasumično stablo sa najviše `n` čvorova i `depth` nivoa.
    fn grow(n: usize, depth: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 || depth == 0 {
            return None;
        }
        let left = next(n);
        let mut node = TreeNode::new(next(10) as i32);
        node.left = grow(left, depth - 1, next);
        node.right = grow(n - 1 - left, depth - 1, next);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn leetcode_examples() {
        check(&tree(&[1, 2, 3]), 25);
        check(&tree(&[4, 9, 0, 5, 1]), 1026);
    }

    #[test]
    fn single_and_chains() {
        check(&tree(&[0]), 0);
        check(&tree(&[7]), 7);
        check(&tree(&[1, 2]), 12);
        check(&tree(&[1, X, 2]), 12);
        // Čvor sa jednim detetom nije list: 1 se ne broji posebno.
        check(&tree(&[1, 0, X, 5]), 105);
    }

    /// Nule na početku ne pišu ništa, a nule u sredini pomeraju cifre.
    #[test]
    fn zeros() {
        check(&tree(&[0, 0, 0]), 0);
        check(&tree(&[0, 1, 2]), 3);
        check(&tree(&[0, 0, X, 0, 7]), 7);
        check(&tree(&[1, 0, 0]), 20);
        check(&tree(&[9, 0, X, 0, X, 9]), 9009);
    }

    /// Dubina 10 i 1000 čvorova: brojevi od deset cifara, ali zbir staje.
    #[test]
    fn largest_allowed() {
        let ten = tree(&[1, 9, X, 9, X, 9, X, 9, X, 9, X, 9, X, 9, X, 9, X, 9]);
        check(&ten, 1_999_999_999);
        // Potpuno stablo od 1000 čvorova: gornjih sedam nivoa su nule, pa
        // svaki od 489 listova čita najviše troznamenkast broj.
        let zeros_on_top: Vec<i32> = (0..1000).map(|i| if i < 127 { 0 } else { 9 }).collect();
        let wide = tree(&zeros_on_top);
        check(&wide, slow(&wide) as i32);
        assert!(slow(&wide) < i64::from(i32::MAX));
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
        let mut checked = 0;
        while checked < 5_000 {
            let n = if checked < 20 {
                1 + next(1000)
            } else {
                1 + next(20)
            };
            let tree = grow(n, 1 + next(10), &mut next);
            let want = slow(&tree);
            // Samo stabla za koja zadatak obećava da zbir staje u i32.
            if want <= i64::from(i32::MAX) {
                check(&tree, want as i32);
                checked += 1;
            }
        }
    }
}
