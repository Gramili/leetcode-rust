//! Stek sa oznakom: uz čvor piše da li su mu deca već poslata na obilazak.
//! Vreme O(n), dodatna memorija O(h). Svaki čvor dvaput prođe kroz stek.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    // Par (čvor, deca su gotova). Na vrhu je ono što dolazi prvo.
    let mut stack: Vec<(Rc<RefCell<TreeNode>>, bool)> = Vec::new();
    if let Some(root) = root {
        stack.push((root, false));
    }

    while let Some((node, expanded)) = stack.pop() {
        if expanded {
            // Drugi put na vrhu: sve ispod njega je već zapisano.
            out.push(node.borrow().val);
            continue;
        }
        // Prvi put: čvor se vraća na stek sa oznakom, a iznad njega deca.
        // Što uđe poslednje, izlazi prvo, pa levo ide na sam vrh.
        let (left, right) = {
            let inner = node.borrow();
            (inner.left.clone(), inner.right.clone())
        };
        stack.push((node, true));
        if let Some(right) = right {
            stack.push((right, false));
        }
        if let Some(left) = left {
            stack.push((left, false));
        }
    }
    out
}
