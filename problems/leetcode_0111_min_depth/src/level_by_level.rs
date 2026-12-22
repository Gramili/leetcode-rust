//! Nivo po nivo: prvi list na koji se naiđe je i najbliži.
//! Vreme O(n), a staje na nivou najbližeg lista. Dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    fn is_leaf(node: &Rc<RefCell<TreeNode>>) -> bool {
        let node = node.borrow();
        node.left.is_none() && node.right.is_none()
    }

    let Some(root) = root else {
        return 0;
    };
    if is_leaf(&root) {
        return 1;
    }
    // Jedan ceo nivo, u kom sigurno nema lista, i mesto za sledeći.
    let mut level = vec![root];
    let mut below = Vec::new();
    let mut depth = 1;

    // Svako stablo ima bar jedan list, pa se petlja uvek završi.
    loop {
        for node in level.drain(..) {
            let node = node.borrow();
            for child in [&node.left, &node.right].into_iter().flatten() {
                if is_leaf(child) {
                    // Na nivou depth i iznad njega lista nema, pa bližeg
                    // od ovoga ne može da bude.
                    return depth + 1;
                }
                below.push(child.clone());
            }
        }
        // Nizovi menjaju uloge, pa se njihova memorija koristi ponovo.
        std::mem::swap(&mut level, &mut below);
        depth += 1;
    }
}
