//! Od vrha naniže: za svaki čvor iznova pregledaj sve ispod njega.
//! Vreme O(n · h), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Da li je svaki čvor ovog podstabla jednak zadatoj vrednosti?
    fn all_equal(spot: &Tree, val: i32) -> bool {
        // U praznom podstablu nema čvora koji bi bio drugačiji.
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        if node.val != val {
            return false;
        }
        // Ovde && sme da stane na prvoj razlici: ništa se ne broji.
        all_equal(&node.left, val) && all_equal(&node.right, val)
    }

    fn count(spot: &Tree) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        let below = count(&node.left) + count(&node.right);
        // Deca su sve ovo već pregledala, ali su vratila samo broj.
        if all_equal(spot, node.val) {
            below + 1
        } else {
            below
        }
    }

    count(&root)
}
