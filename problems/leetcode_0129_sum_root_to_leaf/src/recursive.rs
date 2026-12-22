//! Rekurzija naniže: dete dobije broj koji su napisali njegovi preci.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Zbir brojeva svih listova ispod `node`, ako su preci već napisali
    /// cifre koje čine broj `above`.
    fn sum(node: &Rc<RefCell<TreeNode>>, above: i32) -> i32 {
        let node = node.borrow();
        // Nova cifra ide na kraj: sve dosadašnje se pomere za jedno mesto.
        let number = above * 10 + node.val;
        if node.left.is_none() && node.right.is_none() {
            // Broj je gotov tek na listu.
            return number;
        }
        // Prazno mesto ne daje nijedan broj, pa doprinosi nulom.
        let left = node.left.as_ref().map_or(0, |next| sum(next, number));
        left + node.right.as_ref().map_or(0, |next| sum(next, number))
    }

    root.as_ref().map_or(0, |root| sum(root, 0))
}
