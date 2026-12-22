//! Ako p ima desno dete, odgovor je ispod njega; inače je iznad.
//! Vreme O(h); memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_successor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    let p = p?;
    let below = p.borrow().right.clone();
    if let Some(mut node) = below {
        // Najmanji u desnom podstablu. Koren nije ni potreban.
        loop {
            let left = node.borrow().left.clone();
            match left {
                Some(smaller) => node = smaller,
                None => return Some(node),
            }
        }
    }
    // Inače: poslednji predak kome je p u levom podstablu.
    let wanted = p.borrow().val;
    let mut above = None;
    let mut spot = root;
    while let Some(node) = spot {
        if wanted < node.borrow().val {
            spot = node.borrow().left.clone();
            above = Some(node);
        } else {
            // Manji od p, ili sam p. Desno od p nema ničega, pa je to kraj.
            spot = node.borrow().right.clone();
        }
    }
    above
}
