//! Rešenje za obično stablo, koje poredak vrednosti uopšte ne koristi.
//! Vreme O(n), memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Vraća p ili q ako je ispod samo jedan, a odgovor ako su oba.
    fn find(spot: &Tree, p: i32, q: i32) -> Tree {
        let node = spot.as_ref()?;
        let inner = node.borrow();
        if inner.val == p || inner.val == q {
            return Some(Rc::clone(node));
        }
        // Vrednost ne govori ništa o strani, pa se pitaju obe.
        match (find(&inner.left, p, q), find(&inner.right, p, q)) {
            (Some(_), Some(_)) => Some(Rc::clone(node)),
            (found, None) | (None, found) => found,
        }
    }

    find(&root, p?.borrow().val, q?.borrow().val)
}
