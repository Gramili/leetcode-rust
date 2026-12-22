//! Obilazak svih: podstablo ima jedan čvor više nego njegova dva podstabla
//! zajedno. Vreme O(n); memorija O(log n) za rekurziju.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    fn count(node: &Option<Rc<RefCell<TreeNode>>>) -> i32 {
        let Some(node) = node else {
            return 0;
        };
        let node = node.borrow();
        // Radi za svako stablo, jer o obliku ništa ne pretpostavlja.
        // Zato i ne može da preskoči nijedan čvor.
        1 + count(&node.left) + count(&node.right)
    }
    count(&root)
}
