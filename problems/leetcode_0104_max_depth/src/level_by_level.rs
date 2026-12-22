//! Nivo po nivo: prebroj redove stabla.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // U redu je na početku svakog kruga tačno jedan nivo. Iz praznog
    // korena nastaje prazan red.
    let mut queue: VecDeque<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut depth = 0;

    while !queue.is_empty() {
        depth += 1;
        // Dužina se čita pre petlje: ono što se u njoj doda je već
        // sledeći nivo.
        for _ in 0..queue.len() {
            let Some(node) = queue.pop_front() else {
                break;
            };
            let node = node.borrow();
            // extend nad Option dodaje jedno dete ili nijedno.
            queue.extend(node.left.clone());
            queue.extend(node.right.clone());
        }
    }
    depth
}
