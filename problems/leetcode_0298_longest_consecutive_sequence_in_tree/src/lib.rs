//! LeetCode 298: Binary Tree Longest Consecutive Sequence (premium).
//! https://leetcode.com/problems/binary-tree-longest-consecutive-sequence/
//!
//! Koliko čvorova ima najduži put od roditelja ka detetu na kome je svaka
//! sledeća vrednost tačno za jedan veća? Put sme da počne u bilo kom čvoru,
//! i ide samo naniže. Čvorova je od 1 do 3 · 10⁴, a vrednosti su od
//! -3 · 10⁴ do 3 · 10⁴.

pub mod bottom_up;
pub mod from_every_node;
pub mod own_stack;
pub mod top_down;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("from_every_node", from_every_node::longest_consecutive),
    ("bottom_up", bottom_up::longest_consecutive),
    ("top_down", top_down::longest_consecutive),
    ("own_stack", own_stack::longest_consecutive),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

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

    fn dismantle(tree: Tree) {
        let mut waiting = vec![tree];
        while let Some(spot) = waiting.pop() {
            if let Some(node) = spot {
                let mut node = node.borrow_mut();
                waiting.extend([node.left.take(), node.right.take()]);
            }
        }
    }

    fn chain(n: usize, left: impl Fn(usize) -> bool, val: impl Fn(usize) -> i32) -> Tree {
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

    #[test]
    fn leetcode_examples() {
        let s = Some;
        let first = [s(1), None, s(3), s(2), s(4), None, None, None, s(5)];
        check(&tree_from(&first), 3);
        let second = [s(2), None, s(3), s(2), None, s(1)];
        check(&tree_from(&second), 2);
    }

    #[test]
    fn small_and_tricky() {
        let s = Some;
        check(&tree_from(&[s(0)]), 1);
        check(&tree_from(&[s(1)]), 1);
        check(&None, 0);
        // jednake vrednosti nisu uzastopne
        check(&tree_from(&[s(5), s(5), s(5)]), 1);
        // opadajući niz se ne računa
        check(&tree_from(&[s(3), s(2), None, s(1)]), 1);
        // dva kraka se ne sabiraju: 1-2-3 na obe strane je 3, a ne 5
        check(&tree_from(&[s(1), s(2), s(2), s(3), None, None, s(3)]), 3);
        // vrednosti postoje, ali nisu u vezi roditelj-dete
        check(&tree_from(&[s(1), s(3), None, s(2)]), 1);
        // preko nule
        check(&tree_from(&[s(-1), s(0), None, s(1)]), 3);
        let edge = [s(-30_000), s(-29_999), s(30_000)];
        check(&tree_from(&edge), 2);
    }

    /// Najdublje stablo koje zadatak dozvoljava. Rekurzija dobija veliki
    /// stack, a rešenje sa sopstvenim stekom prolazi i na 64 KB.
    #[test]
    fn largest_allowed() {
        let work = || {
            // Prvo rešenje ovde ima 450 miliona koraka, pa dobija manji lanac.
            for (name, solve) in SOLUTIONS {
                let n = if name == "from_every_node" {
                    3_000
                } else {
                    30_000
                };
                let up = chain(n, |i| i % 2 == 0, |i| i as i32);
                assert_eq!(solve(up.clone()), n as i32, "{name}");
                dismantle(up);
                let down = chain(n, |_| true, |i| -(i as i32));
                assert_eq!(solve(down.clone()), 1, "{name}");
                dismantle(down);
            }
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();

        let small = std::thread::Builder::new().stack_size(64 << 10);
        let work = || {
            let up = chain(30_000, |i| i % 3 == 0, |i| i as i32 - 30_000);
            assert_eq!(own_stack::longest_consecutive(up.clone()), 30_000);
            dismantle(up);
        };
        small.spawn(work).unwrap().join().unwrap();
    }

    fn grow(n: usize, parent: i32, next: &mut impl FnMut(usize) -> usize) -> Tree {
        if n == 0 {
            return None;
        }
        let left = next(n);
        // Najčešće nastavlja roditelja, da bi nizovi bili duži od jedan.
        let val = match next(4) {
            0 => next(5) as i32 - 2,
            1 => parent - 1,
            _ => parent + 1,
        };
        let mut node = TreeNode::new(val);
        node.left = grow(left, val, next);
        node.right = grow(n - 1 - left, val, next);
        Some(Rc::new(RefCell::new(node)))
    }

    /// Prost oblik: svaki put od korena do čvora, pa najduži rep puta u kome
    /// svaki sledeći raste za jedan.
    fn all_paths(tree: &Tree, path: &mut Vec<i32>, best: &mut usize) {
        if let Some(node) = tree {
            let node = node.borrow();
            path.push(node.val);
            for start in 0..path.len() {
                let tail = &path[start..];
                if tail.windows(2).all(|pair| pair[1] - pair[0] == 1) {
                    *best = tail.len().max(*best);
                }
            }
            all_paths(&node.left, path, best);
            all_paths(&node.right, path, best);
            path.pop();
        }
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
        for _ in 0..6_000 {
            let n = 1 + next(24);
            let tree = grow(n, 0, &mut next);
            let mut best = 0;
            all_paths(&tree, &mut Vec::new(), &mut best);
            check(&tree, best as i32);
        }
    }
}
