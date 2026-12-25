//! Od roditelja ka deci: čvor od roditelja dobije dužinu dosadašnjeg niza.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// `length` je dužina niza koji se završava kod roditelja.
    fn walk(spot: &Tree, parent: i32, length: i32, best: &mut i32) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        // Ili nastavlja roditeljev niz, ili počinje svoj.
        let length = if node.val == parent + 1 {
            length + 1
        } else {
            1
        };
        *best = length.max(*best);
        walk(&node.left, node.val, length, best);
        walk(&node.right, node.val, length, best);
    }

    let mut best = 0;
    // Dužina 0: šta god da piše u korenu, njegov niz ima dužinu 1.
    walk(&root, 0, 0, &mut best);
    best
}
