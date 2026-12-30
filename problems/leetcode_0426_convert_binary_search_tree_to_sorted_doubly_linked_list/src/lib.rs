//! LeetCode 426: Convert Binary Search Tree to Sorted Doubly Linked List.
//! https://leetcode.com/problems/convert-binary-search-tree-to-sorted-doubly-linked-list/
//!
//! Preveži stablo pretrage na mestu u kružnu dvostruko povezanu listu,
//! uređenu rastuće: `left` je prethodni, `right` sledeći. Vraća se najmanji
//! čvor. Čvorova je od 0 do 2.000, sa različitim vrednostima.

pub mod join_rings;
pub mod node_list;
pub mod rotations;
pub mod stack;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("node_list", node_list::tree_to_doubly_list),
    ("stack", stack::tree_to_doubly_list),
    ("join_rings", join_rings::tree_to_doubly_list),
    ("rotations", rotations::tree_to_doubly_list),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, ring_free, ring_to_vec, tree_from};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Čvorovi po veličini, bez rekurzije i bez izmene stabla.
    fn inorder(tree: &Tree) -> Vec<Node> {
        let (mut out, mut stack) = (Vec::new(), Vec::new());
        let mut at = tree.clone();
        loop {
            while let Some(node) = at {
                at = node.borrow().left.clone();
                stack.push(node);
            }
            let Some(node) = stack.pop() else {
                return out;
            };
            at = node.borrow().right.clone();
            out.push(node);
        }
    }

    /// `make` svaki put pravi isto stablo, jer ga rešenje menja.
    fn check(make: impl Fn() -> Tree) -> Vec<i32> {
        let mut values = Vec::new();
        for (name, solve) in SOLUTIONS {
            let tree = make();
            let before = inorder(&tree);
            values = before.iter().map(|n| n.borrow().val).collect();
            assert!(values.is_sorted_by(|a, b| a < b), "ulaz nije BST");
            let head = solve(tree);
            // ring_to_vec proverava obe veze i zatvaranje kruga.
            assert_eq!(ring_to_vec(&head), values, "{name}");
            // Isti čvorovi, a ne samo iste vrednosti.
            let mut at = head.clone();
            for node in &before {
                let now = at.expect("krug je prekinut");
                assert!(Rc::ptr_eq(&now, node), "{name}: tuđ čvor");
                at = now.borrow().right.clone();
            }
            drop(at);
            ring_free(&head);
            drop(head);
            // Posle raskidanja kruga čvor drži samo još spisak `before`.
            let free = before.iter().all(|n| Rc::strong_count(n) == 1);
            assert!(free, "{name}: ostao je dodatni vlasnik");
        }
        values
    }

    #[test]
    fn leetcode_examples() {
        let values = [4, 2, 5, 1, 3].map(Some);
        assert_eq!(check(|| tree_from(&values)), [1, 2, 3, 4, 5]);
        assert_eq!(check(|| tree_from(&[2, 1, 3].map(Some))), [1, 2, 3]);
    }

    #[test]
    fn small_shapes() {
        assert_eq!(check(|| None), []);
        // Jedan čvor pokazuje sam na sebe, u oba smera.
        assert_eq!(check(|| tree_from(&[Some(-1_000)])), [-1_000]);
        // Dva čvora: prethodni i sledeći su isti čvor.
        assert_eq!(check(|| tree_from(&[Some(2), Some(1)])), [1, 2]);
        assert_eq!(check(|| tree_from(&[Some(1), None, Some(2)])), [1, 2]);
        // Levo dete ima desno podstablo, pa ono menja roditelja.
        let bent = [Some(5), Some(1), None, None, Some(3), Some(2), Some(4)];
        assert_eq!(check(|| tree_from(&bent)), [1, 2, 3, 4, 5]);
    }

    fn node(val: i32, left: Tree, right: Tree) -> Tree {
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    /// Najdublja dozvoljena stabla: samo levo, samo desno, i cik-cak.
    #[test]
    fn deepest_chains() {
        let n = 2_000;
        let expected: Vec<i32> = (0..n).collect();
        let left = || (0..n).fold(None, |below, x| node(x, below, None));
        let right = || (0..n).rev().fold(None, |below, x| node(x, None, below));
        // 0, n-1, 1, n-2, ...: strana se menja na svakom nivou.
        let zigzag = || {
            (0..n).rev().fold(None, |below, depth| {
                if depth % 2 == 0 {
                    node(depth / 2, None, below)
                } else {
                    node(n - 1 - depth / 2, below, None)
                }
            })
        };
        assert_eq!(check(left), expected);
        assert_eq!(check(right), expected);
        assert_eq!(check(zigzag), expected);
    }

    #[test]
    fn random_trees() {
        fn next(state: &mut u64, limit: usize) -> usize {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            ((*state >> 20) % limit as u64) as usize
        }
        fn grow(values: &[i32], state: &mut u64) -> Tree {
            if values.is_empty() {
                return None;
            }
            let at = next(state, values.len());
            let left = grow(&values[..at], state);
            node(values[at], left, grow(&values[at + 1..], state))
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for round in 0..2_000 {
            let n = if round < 20 {
                2_000
            } else {
                next(&mut state, 25)
            };
            let start = next(&mut state, 3) as i32 - 1_000;
            let values: Vec<i32> = (start..).take(n).collect();
            let seed = state;
            assert_eq!(check(|| grow(&values, &mut seed.clone())), values);
        }
    }
}
