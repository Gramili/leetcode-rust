//! Roditelj traži suseda za svoje poslednje dete, pa se prvo silazi desno.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::Node;
use std::cell::RefCell;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    type Link = Option<Rc<RefCell<Node>>>;

    /// Prvo dete desno od roditelja: preskaču se čvorovi bez dece.
    fn first_child(mut parent: Link) -> Link {
        while let Some(node) = parent {
            let node = node.borrow();
            let child = node.left.as_ref().or(node.right.as_ref());
            if child.is_some() {
                return child.cloned();
            }
            parent = node.next.clone();
        }
        None
    }

    fn visit(node: &Rc<RefCell<Node>>) {
        let node = node.borrow();
        if let (Some(left), Some(right)) = (&node.left, &node.right) {
            left.borrow_mut().next = Some(right.clone());
        }
        // Samo poslednje dete gleda preko granice roditelja.
        if let Some(outer) = node.right.as_ref().or(node.left.as_ref()) {
            outer.borrow_mut().next = first_child(node.next.clone());
        }
        // Desno pre levog: traženje ide udesno po gornjem nivou, pa on
        // u tom delu već mora da bude povezan.
        if let Some(right) = &node.right {
            visit(right);
        }
        if let Some(left) = &node.left {
            visit(left);
        }
    }

    if let Some(node) = &root {
        visit(node);
    }
    root
}
