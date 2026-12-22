//! Ceo obilazak: izmeri udaljenost svakog čvora i zapamti najmanju. Red u
//! stablu se ne koristi.
//! Vreme O(n); memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Uz najbolju vrednost ide i njena udaljenost, da se ne računa opet.
    fn look(tree: &Tree, target: f64, best: &mut (f64, i32)) {
        let Some(node) = tree else { return };
        let node = node.borrow();
        let away = (f64::from(node.val) - target).abs();
        // Kad su jednako daleko, bolja je manja vrednost.
        if (away, node.val) < *best {
            *best = (away, node.val);
        }
        // Sledeći bliži može da bude na bilo kojoj strani.
        look(&node.left, target, best);
        look(&node.right, target, best);
    }

    let mut best = (f64::INFINITY, i32::MAX);
    look(&root, target, &mut best);
    best.1
}
