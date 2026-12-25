//! Pravilo pravo iz zadatka: ili kuća i unuci, ili samo deca, bez pamćenja.
//! Vreme O(1,6ⁿ) na lancu, dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Najviše što može da se uzme iz podstabla.
    fn best(spot: &Tree) -> i32 {
        let Some(node) = spot else { return 0 };
        let node = node.borrow();
        // Kuća se preskače: svako dete odlučuje za sebe.
        let skip = best(&node.left) + best(&node.right);
        // Kuća se uzima: deca otpadaju, pa se pitaju unuci.
        let mut take = node.val;
        for child in [&node.left, &node.right].into_iter().flatten() {
            let child = child.borrow();
            take += best(&child.left) + best(&child.right);
        }
        skip.max(take)
    }

    best(&root)
}
