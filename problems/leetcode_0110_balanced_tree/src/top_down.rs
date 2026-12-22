//! Od vrha naniže: u svakom čvoru izmeri obe visine iz početka.
//! Vreme O(n√n) u najgorem slučaju, dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Broj nivoa; prolazi kroz celo podstablo svaki put kad se pozove.
    fn height(spot: &Tree) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        1 + height(&node.left).max(height(&node.right))
    }

    fn balanced(spot: &Tree) -> bool {
        // Prazno podstablo je uravnoteženo.
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        // Prvo ovaj čvor, pa tek onda deca. Ona će iste visine da mere
        // ponovo, jer ih niko nije zapamtio.
        height(&node.left).abs_diff(height(&node.right)) <= 1
            && balanced(&node.left)
            && balanced(&node.right)
    }

    balanced(&root)
}
