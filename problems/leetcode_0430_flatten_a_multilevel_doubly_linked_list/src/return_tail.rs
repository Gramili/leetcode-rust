//! Rekurzija: poravnaj podlistu i vrati njen poslednji čvor.
//! Vreme O(n), dodatna memorija O(d), gde je d broj nivoa.

use leetcode_types::{Multi, MultiNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn flatten(head: Multi) -> Multi {
    type Node = Rc<RefCell<MultiNode>>;

    /// `b` dolazi odmah iza `a`, u oba smera.
    fn connect(a: &Node, b: &Node) {
        a.borrow_mut().next = Some(b.clone());
        b.borrow_mut().prev = Some(Rc::downgrade(a));
    }

    /// Poravna listu koja počinje sa `node` i vrati njen kraj.
    fn visit(mut node: Node) -> Node {
        loop {
            // Obe veze se iznesu pre nego što se ijedna prepiše.
            let child = node.borrow_mut().child.take();
            let next = node.borrow_mut().next.take();
            if let Some(child) = child {
                connect(&node, &child);
                // Ostatak se nastavlja na kraj podliste, a ne na čvor.
                node = visit(child);
            }
            let Some(next) = next else {
                return node;
            };
            connect(&node, &next);
            node = next;
        }
    }

    if let Some(node) = &head {
        visit(node.clone());
    }
    head
}
