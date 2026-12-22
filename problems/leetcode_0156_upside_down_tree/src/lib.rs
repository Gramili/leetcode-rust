//! LeetCode 156: Binary Tree Upside Down (premium).
//! https://leetcode.com/problems/binary-tree-upside-down/
//!
//! Svaki desni čvor je list i ima levog brata, ili ga nema. Okreni stablo
//! naopako: levo dete postaje roditelj, roditelj njegovo desno dete, a
//! desni brat njegovo levo dete. Čvorova ima od 0 do 10. Tekst je po
//! sećanju, jer je zadatak na LeetCode-u samo za pretplatnike.

pub mod recursion;
pub mod reverse_in_place;
pub mod spine_stack;

use leetcode_types::Tree;

pub type Solver = fn(Tree) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recursion", recursion::upside_down_binary_tree),
    ("spine_stack", spine_stack::upside_down_binary_tree),
    (
        "reverse_in_place",
        reverse_in_place::upside_down_binary_tree,
    ),
];

/// Stablo dozvoljenog oblika: leva grana sa vrednostima `spine`, odozgo
/// nadole, a `rights[i]` je desni list čvora `spine[i]`. Dno grane nema
/// levo dete, pa ni desnog, i zato je `rights` za jedan kraći.
pub fn spine_tree(spine: &[i32], rights: &[Option<i32>]) -> Tree {
    use leetcode_types::TreeNode;
    use std::{cell::RefCell, rc::Rc};
    assert_eq!(rights.len(), spine.len().saturating_sub(1));
    // Odozdo naviše, pa nema rekurzije ni za dugu granu.
    let mut below: Tree = None;
    for (i, &val) in spine.iter().enumerate().rev() {
        let right = rights
            .get(i)
            .copied()
            .flatten()
            .map(|v| Rc::new(RefCell::new(TreeNode::new(v))));
        below = Some(Rc::new(RefCell::new(TreeNode {
            val,
            left: below,
            right,
        })));
    }
    below
}

/// Oslobađa stablo bez rekurzije, za duge grane u testovima i merenju.
pub fn free_tree(root: Tree) {
    let mut stack: Vec<_> = root.into_iter().collect();
    while let Some(node) = stack.pop() {
        let mut open = node.borrow_mut();
        stack.extend(open.left.take());
        stack.extend(open.right.take());
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<TreeNode>>;

    /// Svi čvorovi stabla, bez rekurzije.
    fn nodes(tree: &Tree) -> Vec<Node> {
        let mut out = Vec::new();
        let mut stack: Vec<Node> = tree.iter().cloned().collect();
        while let Some(node) = stack.pop() {
            stack.extend(node.borrow().right.clone());
            stack.extend(node.borrow().left.clone());
            out.push(node);
        }
        out
    }

    /// Očekivan rezultat, sagrađen iz novih čvorova: novi koren je dno
    /// grane, a niz desnu ivicu idu ostali čvorovi grane, odozdo naviše.
    fn expected(spine: &[i32], rights: &[Option<i32>]) -> Vec<Option<i32>> {
        let mut built: Tree = None;
        for (i, &val) in spine.iter().enumerate() {
            let left = i
                .checked_sub(1)
                .and_then(|p| rights[p])
                .map(|v| Rc::new(RefCell::new(TreeNode::new(v))));
            built = Some(Rc::new(RefCell::new(TreeNode {
                val,
                left,
                right: built,
            })));
        }
        let out = tree_to_vec(&built);
        free_tree(built);
        out
    }

    /// Svako rešenje dobija svoje stablo, jer ga menja.
    fn check(spine: &[i32], rights: &[Option<i32>]) {
        let want = expected(spine, rights);
        for (name, solve) in SOLUTIONS {
            let tree = spine_tree(spine, rights);
            let before = nodes(&tree);
            let got = solve(tree);
            assert_eq!(tree_to_vec(&got), want, "{name}: {spine:?} {rights:?}");
            // Isti čvorovi, a ne nove kopije, i bez dodatnih vlasnika.
            let after = nodes(&got);
            assert_eq!(after.len(), before.len(), "{name}: broj čvorova");
            for node in &before {
                assert!(after.iter().any(|n| Rc::ptr_eq(n, node)), "{name}");
                // Drže ga `before`, `after` i roditelj ili `got`.
                assert_eq!(Rc::strong_count(node), 3, "{name}: vlasnici");
            }
            drop(after);
            free_tree(got);
        }
    }

    #[test]
    fn leetcode_examples() {
        // [1, 2, 3, 4, 5] -> [4, 5, 2, null, null, 3, 1]
        let values = [1, 2, 3, 4, 5].map(Some);
        let mut tree = None;
        for (name, solve) in SOLUTIONS {
            tree = solve(tree_from(&values));
            let want = [4, 5, 2, 0, 0, 3, 1].map(|x| (x > 0).then_some(x));
            assert_eq!(tree_to_vec(&tree), want, "{name}");
        }
        free_tree(tree);
        check(&[1, 2, 4], &[Some(3), Some(5)]);
        check(&[], &[]);
        check(&[1], &[]);
    }

    #[test]
    fn edge_cases() {
        // Samo leva grana, bez desnih listova.
        check(&[1, 2, 3, 4], &[None, None, None]);
        // Desni list samo na vrhu, samo na dnu, i ponovljene vrednosti.
        check(&[1, 2, 3], &[Some(9), None]);
        check(&[1, 2, 3], &[None, Some(9)]);
        check(&[7, 7, 7], &[Some(7), Some(7)]);
        check(&[1, 2], &[Some(3)]);
        // Najveće po zadatku: 10 čvorova.
        check(&[1, 2, 3, 4, 5], &[Some(6), Some(7), Some(8), Some(9)]);
        check(&[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], &[None; 9]);
    }

    #[test]
    fn deep_spines() {
        let spine: Vec<i32> = (0..3_000).collect();
        let full: Vec<Option<i32>> = (1..3_000).map(Some).collect();
        check(&spine, &full);
        check(&spine, &vec![None; 2_999]);
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let h = next(12) as usize;
            let spine: Vec<i32> = (0..h).map(|_| next(10) as i32 + 1).collect();
            let rights: Vec<Option<i32>> = (1..h)
                .map(|_| (next(3) > 0).then(|| next(10) as i32 + 1))
                .collect();
            check(&spine, &rights);
        }
    }
}
