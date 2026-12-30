//! Red: skida se tačno jedan nivo, a na kraj reda ulazi sledeći.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Prazan koren ne ulazi u red, pa se petlja ni ne pokrene.
    let mut queue: VecDeque<_> = root.into_iter().collect();

    while !queue.is_empty() {
        // Sada su u redu svi čvorovi jednog nivoa i niko drugi. Broj mora
        // da se zapamti pre petlje, jer u njoj već ulaze njihova deca.
        let count = queue.len();
        let mut level = Vec::with_capacity(count);
        for _ in 0..count {
            let Some(node) = queue.pop_front() else {
                break;
            };
            let node = node.borrow();
            level.push(node.val);
            // Sva deca idu na kraj, iza onih koji su još na ovom nivou.
            queue.extend(node.children.iter().cloned());
        }
        out.push(level);
    }
    out
}
