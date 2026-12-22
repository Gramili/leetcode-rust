//! Rekurzija: do najbližeg lista se stiže kroz dete kome je on bliži.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Broj čvorova na najkraćem putu od `node` do lista ispod njega.
    fn nearest(node: &Rc<RefCell<TreeNode>>) -> i32 {
        let node = node.borrow();
        match (&node.left, &node.right) {
            // List: put se ovde završava, i na njemu je samo ovaj čvor.
            (None, None) => 1,
            // Jedna strana je prazna. Kroz nju ne vodi nijedan put, pa
            // njena nula ne sme da uđe u poređenje.
            (Some(only), None) | (None, Some(only)) => 1 + nearest(only),
            // Tek kad postoje oba deteta, ima šta da se bira.
            (Some(left), Some(right)) => 1 + nearest(left).min(nearest(right)),
        }
    }

    // Prazno stablo nema nijedan list, a dogovoren odgovor je nula.
    root.as_ref().map_or(0, nearest)
}
