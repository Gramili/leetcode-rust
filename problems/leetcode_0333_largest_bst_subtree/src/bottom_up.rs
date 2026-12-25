//! Od dece ka roditelju: podstablo javi najmanju i najveću vrednost, i broj
//! čvorova. Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// (najmanja, najveća, broj čvorova), ili None ako nije stablo pretrage.
    fn check(spot: &Tree, best: &mut i32) -> Option<(i32, i32, i32)> {
        let Some(node) = spot else {
            // Prazno ne sme nikome da smeta: najmanja mu je veća od svih, a
            // najveća manja od svih.
            return Some((i32::MAX, i32::MIN, 0));
        };
        let node = node.borrow();
        // Prvo oba poziva, pa tek onda upitnik. Sa upitnikom odmah iza
        // levog poziva desna strana se ne bi ni pregledala.
        let left = check(&node.left, best);
        let right = check(&node.right, best);
        let (left_min, left_max, left_size) = left?;
        let (right_min, right_max, right_size) = right?;

        // Važne su samo dve vrednosti: najveća levo i najmanja desno.
        if left_max >= node.val || right_min <= node.val {
            return None;
        }
        let size = left_size + right_size + 1;
        *best = size.max(*best);
        // Sam čvor je krajnji samo kad sa te strane nema nikoga.
        Some((left_min.min(node.val), right_max.max(node.val), size))
    }

    let mut best = 0;
    // Šta je javio sam koren nije važno, najbolji je već upisan.
    check(&root, &mut best);
    best
}
