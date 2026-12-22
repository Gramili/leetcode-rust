//! Silazak kao pri traženju cilja, uz pamćenje najbliže vrednosti sa puta.
//! Vreme O(h); memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {
    let mut best = (f64::INFINITY, i32::MAX);
    let mut spot = root;
    while let Some(node) = spot {
        let node = node.borrow();
        let val = f64::from(node.val);
        let away = (val - target).abs();
        // Kad su jednako daleko, bolja je manja vrednost.
        if (away, node.val) < best {
            best = (away, node.val);
        }
        // Na drugoj strani su sve vrednosti dalje od cilja nego ova.
        spot = if target < val {
            node.left.clone()
        } else {
            node.right.clone()
        };
    }
    best.1
}
