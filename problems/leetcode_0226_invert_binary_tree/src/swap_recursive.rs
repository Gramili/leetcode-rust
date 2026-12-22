//! Rekurzija: zameni decu čvora, pa uradi isto u oba podstabla.
//! Vreme O(n); memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
    fn invert(node: &Rc<RefCell<TreeNode>>) {
        // Jedna dozvola za upis u ceo čvor. Iz nje se onda vade dve veze
        // odjednom, što kroz sam RefMut ne bi prošlo.
        let node = &mut *node.borrow_mut();
        // Premeštaju se samo dve veze; podstabla ostaju gde jesu.
        std::mem::swap(&mut node.left, &mut node.right);
        // Svako dete tačno jednom. Posle zamene je svejedno koje je prvo.
        if let Some(left) = &node.left {
            invert(left);
        }
        if let Some(right) = &node.right {
            invert(right);
        }
    }
    if let Some(root) = &root {
        invert(root);
    }
    // Koren je isti čvor kao na početku, samo su mu deca na drugoj strani.
    root
}
