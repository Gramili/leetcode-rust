//! Rekurzija sa oznakom: petlja silazi levo, a poziv ide samo udesno.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Zbir levih listova u podstablu čvora `node`, koji sam nije levo dete.
    fn sum(mut node: Rc<RefCell<TreeNode>>) -> i32 {
        let mut total = 0;
        // Da li je tekući čvor levo dete? Prvi nije: on je koren ili
        // nečije desno dete.
        let mut is_left = false;
        loop {
            let left = {
                let node = node.borrow();
                if let Some(right) = &node.right {
                    // clone pravi novog vlasnika, a ne kopiju čvora.
                    total += sum(right.clone());
                } else if is_left && node.left.is_none() {
                    // Nema dece, a stiglo se levom vezom: levi list.
                    total += node.val;
                }
                node.left.clone()
            };
            let Some(left) = left else {
                return total;
            };
            node = left;
            // Odavde je svaki čvor u ovoj petlji nečije levo dete.
            is_left = true;
        }
    }

    root.map_or(0, sum)
}
