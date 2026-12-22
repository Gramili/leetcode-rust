//! Silazak od korena do prvog čvora koji razdvaja p i q.
//! Vreme O(h), memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Od p i q su potrebne samo vrednosti: poredak sve ostalo već zna.
    let (p, q) = (p?.borrow().val, q?.borrow().val);
    let mut node = root?;
    loop {
        let val = node.borrow().val;
        let next = if p < val && q < val {
            // Oba su manja, dakle oba su u levom podstablu.
            node.borrow().left.clone()
        } else if p > val && q > val {
            // Oba su veća, dakle oba su u desnom podstablu.
            node.borrow().right.clone()
        } else {
            // Nisu na istoj strani, ili je jedan od njih baš ovaj čvor.
            return Some(node);
        };
        // Stari čvor se ovde otpušta; ništa iza nas se ne pamti.
        node = next?;
    }
}
