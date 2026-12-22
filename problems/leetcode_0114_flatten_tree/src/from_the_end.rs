//! Obilazak unazad: lista se gradi od poslednjeg čvora ka korenu.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    type Node = Rc<RefCell<TreeNode>>;

    /// `after` je gotov deo liste: sve što dolazi posle ovog podstabla.
    /// Vraća se isti čvor, sada kao početak duže liste.
    fn visit(node: Node, mut after: Option<Node>) -> Node {
        // Oba deteta se iznesu odmah, pa obe veze ostaju prazne.
        let mut open = node.borrow_mut();
        let (left, right) = (open.left.take(), open.right.take());
        // Obrnut red: prvo ono što je u listi na samom kraju.
        if let Some(right) = right {
            after = Some(visit(right, after));
        }
        if let Some(left) = left {
            after = Some(visit(left, after));
        }
        // Sve posle ovog čvora je gotovo, i on staje ispred toga.
        open.right = after;
        drop(open);
        node
    }

    if let Some(node) = root.take() {
        *root = Some(visit(node, None));
    }
}
