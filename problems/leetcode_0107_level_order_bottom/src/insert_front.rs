//! Ubacivanje na početak: svaki novi nivo gura sve dotadašnje za jedno mesto.
//! Vreme O(n + h²), dakle O(n²) za lanac, a dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn level_order_bottom(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    let mut queue: VecDeque<_> = root.into_iter().collect();

    while !queue.is_empty() {
        // U redu je tačno jedan nivo. Deca koja usput uđu su već sledeći.
        let count = queue.len();
        let mut level = Vec::with_capacity(count);
        for _ in 0..count {
            let Some(node) = queue.pop_front() else {
                break;
            };
            let node = node.borrow();
            level.push(node.val);
            queue.extend(node.left.clone());
            queue.extend(node.right.clone());
        }
        // Dublji nivo ide ispred svih ranijih. Da bi mesto 0 bilo slobodno,
        // svaki od njih se pomera.
        out.insert(0, level);
    }
    out
}
