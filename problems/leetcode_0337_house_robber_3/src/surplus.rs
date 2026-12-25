//! Jedan broj po čvoru: koliko kuća vredi više od dece koju isključuje.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Vraća višak kuće: za koliko podstablo vredi više kad ona sme da se
    /// uzme. Usput sabira sve viškove, i taj zbir je odgovor.
    fn surplus(spot: &Option<Rc<RefCell<TreeNode>>>, total: &mut i32) -> i32 {
        let Some(node) = spot else { return 0 };
        let node = node.borrow();
        // Toliko se gubi kad deca zbog ove kuće moraju da se preskoče.
        let lost = surplus(&node.left, total) + surplus(&node.right, total);
        // Ako se gubi više nego što kuća vredi, ona se ne uzima.
        let extra = (node.val - lost).max(0);
        *total += extra;
        extra
    }

    let mut total = 0;
    surplus(&root, &mut total);
    total
}
