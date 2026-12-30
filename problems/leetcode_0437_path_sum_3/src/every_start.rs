//! Pretraga iz svakog čvora: svaki je redom početak, pa se sabira naniže.
//! Vreme O(n · h), dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {
    /// Putevi koji počinju baš u ovom čvoru, a do njega je ostalo `rest`.
    fn down(node: &Rc<RefCell<TreeNode>>, rest: i64) -> i32 {
        let node = node.borrow();
        let rest = rest - i64::from(node.val);
        // Pogodak ne prekida silazak: niže može opet da bude nula.
        let mut count = i32::from(rest == 0);
        for child in [&node.left, &node.right].into_iter().flatten() {
            count += down(child, rest);
        }
        count
    }

    /// Svaki čvor podstabla je redom početak.
    fn starts(node: &Rc<RefCell<TreeNode>>, target: i64) -> i32 {
        let mut count = down(node, target);
        let node = node.borrow();
        for child in [&node.left, &node.right].into_iter().flatten() {
            // Novi početak traži ceo zbir, a ne ostatak.
            count += starts(child, target);
        }
        count
    }

    root.map_or(0, |root| starts(&root, i64::from(target_sum)))
}
