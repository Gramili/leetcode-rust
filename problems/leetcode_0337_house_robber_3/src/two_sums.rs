//! Od dece ka roditelju: svako podstablo javi dva zbira, bez svoje kuće i
//! sa njom. Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Vraća (najviše bez ove kuće, najviše sa njom).
    fn sums(spot: &Option<Rc<RefCell<TreeNode>>>) -> (i32, i32) {
        // Prazno mesto: nema šta ni da se preskoči ni da se uzme.
        let Some(node) = spot else { return (0, 0) };
        let node = node.borrow();
        let (left_skip, left_take) = sums(&node.left);
        let (right_skip, right_take) = sums(&node.right);
        // Bez ove kuće: svako dete daje svoj bolji zbir.
        let skip = left_skip.max(left_take) + right_skip.max(right_take);
        // Sa njom: nijedno dete ne sme da bude uzeto.
        let take = node.val + left_skip + right_skip;
        (skip, take)
    }

    let (skip, take) = sums(&root);
    skip.max(take)
}
