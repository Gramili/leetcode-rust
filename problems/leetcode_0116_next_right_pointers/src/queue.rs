//! Pretraga u širinu: sused je onaj ko je sledeći u redu.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::Node;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    let mut queue: VecDeque<_> = root.iter().cloned().collect();
    // Koliko je čvorova dosad izašlo iz reda.
    let mut number = 0_usize;

    while let Some(node) = queue.pop_front() {
        number += 1;
        let mut node = node.borrow_mut();
        // Deca staju na kraj, iza svih koji su još na ovom nivou.
        queue.extend(node.left.clone());
        queue.extend(node.right.clone());
        // Nivoi imaju 1, 2, 4, 8... čvorova, pa su poslednji na nivou
        // 1. 3. 7. i 15. po redu: za jedan manje od stepena dvojke.
        if !(number + 1).is_power_of_two() {
            node.next = queue.front().cloned();
        }
    }
    root
}
