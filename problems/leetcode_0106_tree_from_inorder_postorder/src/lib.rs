//! LeetCode 106: Construct Binary Tree from Inorder and Postorder Traversal.
//! https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/
//!
//! Od zapisa inorder i postorder napravi binarno stablo. Sve vrednosti su
//! različite, a čvorova ima od 1 do 3000.

pub mod explicit_stack;
pub mod position_table;
pub mod ready_subtrees;
pub mod split_slices;
pub mod stop_value;

use leetcode_types::Tree;

/// Ulazi su redom inorder i postorder.
pub type Solver = fn(Vec<i32>, Vec<i32>) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("split_slices", split_slices::build_tree),
    ("position_table", position_table::build_tree),
    ("ready_subtrees", ready_subtrees::build_tree),
    ("explicit_stack", explicit_stack::build_tree),
    ("stop_value", stop_value::build_tree),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    fn check(inorder: &[i32], postorder: &[i32], expected: &[Option<i32>]) {
        for (name, solve) in SOLUTIONS {
            let tree = solve(inorder.to_vec(), postorder.to_vec());
            assert_eq!(
                tree_to_vec(&tree),
                expected,
                "{name}: {inorder:?}, {postorder:?}"
            );
            if let Some(root) = &tree {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Oba zapisa jednog stabla.
    fn walks(tree: &Tree) -> (Vec<i32>, Vec<i32>) {
        fn visit(spot: &Tree, inorder: &mut Vec<i32>, post: &mut Vec<i32>) {
            let Some(node) = spot else { return };
            let node = node.borrow();
            visit(&node.left, inorder, post);
            inorder.push(node.val);
            visit(&node.right, inorder, post);
            post.push(node.val);
        }
        let mut out = (Vec::new(), Vec::new());
        visit(tree, &mut out.0, &mut out.1);
        out
    }

    #[test]
    fn leetcode_examples() {
        let tree = [3, 9, 20, 0, 0, 15, 7].map(|x| (x > 0).then_some(x));
        check(&[9, 3, 15, 20, 7], &[9, 15, 7, 20, 3], &tree);
        check(&[-1], &[-1], &[Some(-1)]);
    }

    /// Isti postorder, a različita stabla: zato je potreban i drugi zapis.
    #[test]
    fn same_postorder_different_tree() {
        check(&[2, 1], &[2, 1], &[Some(1), Some(2)]);
        check(&[1, 2], &[2, 1], &[Some(1), None, Some(2)]);
    }

    /// Za prazne nizove nema ni stabla. Zadatak to ne dozvoljava.
    #[test]
    fn empty_input() {
        check(&[], &[], &[]);
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }

        /// n različitih vrednosti u nasumičnom redosledu, iz celog opsega.
        fn values(&mut self, n: usize) -> Vec<i32> {
            let mut all: Vec<i32> = (-3_000..=3_000).collect();
            for i in 0..n {
                let j = i + self.below(all.len() - i);
                all.swap(i, j);
            }
            all.truncate(n);
            all
        }
    }

    /// Stablo čiji je inorder baš `values`; `pick` bira mesto korena.
    fn grow(values: &[i32], pick: &mut impl FnMut(usize) -> usize) -> Tree {
        if values.is_empty() {
            return None;
        }
        let middle = pick(values.len());
        let mut node = TreeNode::new(values[middle]);
        node.left = grow(&values[..middle], pick);
        node.right = grow(&values[middle + 1..], pick);
        Some(Rc::new(RefCell::new(node)))
    }

    #[test]
    fn random_trees() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..2_000 {
            let n = 1 + random.below(20);
            let values = random.values(n);
            let tree = grow(&values, &mut |limit| random.below(limit));
            let (first, second) = walks(&tree);
            check(&first, &second, &tree_to_vec(&tree));
        }
    }

    /// Najveća dozvoljena dužina. Lanac je i najdublja rekurzija, i pri
    /// pravljenju i pri oslobađanju stabla.
    #[test]
    fn largest_trees() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        let values = random.values(3_000);
        let mut turn = false;
        let trees = [
            grow(&values, &mut |_| 0),
            grow(&values, &mut |limit| limit - 1),
            grow(&values, &mut |limit| {
                turn = !turn;
                if turn { 0 } else { limit - 1 }
            }),
            grow(&values, &mut |limit| limit / 2),
            grow(&values, &mut |limit| random.below(limit)),
        ];
        for tree in trees {
            let (first, second) = walks(&tree);
            check(&first, &second, &tree_to_vec(&tree));
        }
    }
}
