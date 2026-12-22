//! Rekurzija: visina stabla je jedan više od visine većeg podstabla.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Broj nivoa u podstablu čiji je koren `node`.
    fn height(node: &Rc<RefCell<TreeNode>>) -> i32 {
        // Stablo se samo gleda, pa je dovoljna pozajmica za čitanje.
        let node = node.borrow();
        // Prvo odgovore oba deteta. map_or daje nulu za prazno mesto, pa
        // se za njega funkcija i ne poziva.
        let left = node.left.as_ref().map_or(0, height);
        let right = node.right.as_ref().map_or(0, height);
        // Tek onda ovaj čvor: duži put plus on sam.
        1 + left.max(right)
    }

    // Koren sme da bude prazan; tada nema nijednog nivoa.
    root.as_ref().map_or(0, height)
}
