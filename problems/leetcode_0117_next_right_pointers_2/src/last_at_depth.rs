//! Obilazak u dubinu koji za svaku dubinu pamti poslednji viđen čvor.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::Node;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    type Link = Rc<RefCell<Node>>;

    fn visit(node: &Link, depth: usize, last: &mut Vec<Link>) {
        match last.get_mut(depth) {
            // Na ovoj dubini je neko već bio, i to levo od ovog čvora.
            Some(spot) => {
                let before = mem::replace(spot, node.clone());
                before.borrow_mut().next = Some(node.clone());
            }
            // Prvi na ovoj dubini: levo od njega nema nikoga.
            None => last.push(node.clone()),
        }
        let node = node.borrow();
        // Levo pre desnog, da čvorovi svakog nivoa stižu sleva nadesno.
        if let Some(left) = &node.left {
            visit(left, depth + 1, last);
        }
        if let Some(right) = &node.right {
            visit(right, depth + 1, last);
        }
    }

    if let Some(node) = &root {
        visit(node, 0, &mut Vec::new());
    }
    root
}
