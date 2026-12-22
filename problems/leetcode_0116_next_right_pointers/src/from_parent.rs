//! Roditelj povezuje svoju decu, pa rekurzija silazi niže.
//! Vreme O(n), dodatna memorija O(log n), jer je stablo savršeno.

use leetcode_types::Node;
use std::cell::RefCell;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    fn visit(node: &Rc<RefCell<Node>>) {
        let node = node.borrow();
        // Savršeno stablo: čvor ima ili oba deteta ili nijedno.
        let (Some(left), Some(right)) = (&node.left, &node.right) else {
            return;
        };
        // Braća: levo dete pokazuje na desno.
        left.borrow_mut().next = Some(right.clone());
        // Rođaci: sused roditelja već stoji u node.next, jer je upisan
        // pre silaska. Prvo njegovo dete je sused našeg desnog deteta.
        if let Some(neighbour) = &node.next {
            right.borrow_mut().next = neighbour.borrow().left.clone();
        }
        visit(left);
        visit(right);
    }

    if let Some(node) = &root {
        visit(node);
    }
    root
}
