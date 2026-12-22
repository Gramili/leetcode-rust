//! Ceo nivo stoji u nizu, pa je sused prosto sledeći u nizu.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::Node;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    let mut level: Vec<Rc<RefCell<Node>>> = root.iter().cloned().collect();
    let mut below = Vec::new();

    while !level.is_empty() {
        // Svaki čvor pokazuje na onog iza sebe. Poslednji nema par.
        for pair in level.windows(2) {
            pair[0].borrow_mut().next = Some(pair[1].clone());
        }
        // Skupljaju se samo deca koja postoje, pa rupa u nizu nema.
        for node in level.drain(..) {
            let node = node.borrow();
            below.extend(node.left.clone());
            below.extend(node.right.clone());
        }
        mem::swap(&mut level, &mut below);
    }
    root
}
