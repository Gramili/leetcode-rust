//! Stek sa dubinama: svaki čvor nosi svoju udaljenost od korena.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Čvorovi koji čekaju, svaki sa svojom dubinom. Koren je na dubini 1.
    let mut stack = Vec::new();
    stack.extend(root.map(|root| (root, 1)));
    let mut deepest = 0;

    while let Some((node, depth)) = stack.pop() {
        // Ne mora da se proverava da li je list: dete će samo dati veći
        // broj.
        deepest = deepest.max(depth);
        let node = node.borrow();
        for child in [&node.right, &node.left].into_iter().flatten() {
            // Dete je za jedan dublje od ovog čvora. clone pravi samo još
            // jednu vezu ka njemu.
            stack.push((child.clone(), depth + 1));
        }
    }
    deepest
}
