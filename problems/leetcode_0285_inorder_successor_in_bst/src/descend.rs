//! Silazak od korena: poslednji čvor od kog se skrenulo levo.
//! Vreme O(h); memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_successor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Od p treba samo vrednost.
    let wanted = p?.borrow().val;
    let mut best = None;
    let mut spot = root;
    while let Some(node) = spot {
        if node.borrow().val > wanted {
            // Kandidat. Bolji, dakle manji, može da bude samo levo.
            spot = node.borrow().left.clone();
            best = Some(node);
        } else {
            // Ovaj i svi levo od njega nisu veći od tražene.
            spot = node.borrow().right.clone();
        }
    }
    best
}
