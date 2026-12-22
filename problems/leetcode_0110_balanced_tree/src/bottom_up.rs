//! Od dece ka roditelju: podstablo vrati visinu ili vest da nije u redu.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    /// Visina podstabla, ili None ako u njemu neki čvor nije uravnotežen.
    fn height(spot: &Option<Rc<RefCell<TreeNode>>>) -> Option<i32> {
        // Prazno mesto je uravnoteženo, i visina mu je nula.
        let Some(node) = spot else {
            return Some(0);
        };
        let node = node.borrow();
        // Upitnik prosleđuje None naviše. Ako levo nije u redu, desno se
        // ni ne gleda.
        let left = height(&node.left)?;
        let right = height(&node.right)?;
        if left.abs_diff(right) > 1 {
            return None;
        }
        // Roditelj dobija gotovu visinu i ne mora da silazi ponovo.
        Some(1 + left.max(right))
    }

    // Sama visina nije potrebna, nego samo to da postoji.
    height(&root).is_some()
}
