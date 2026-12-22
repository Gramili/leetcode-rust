//! Stek čvorova koji čekaju; svaki skinut se kači iza prethodnog.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    type Node = Rc<RefCell<TreeNode>>;

    let mut stack: Vec<Node> = root.iter().cloned().collect();
    // Kraj dosad napravljene liste.
    let mut last: Option<Node> = None;

    while let Some(node) = stack.pop() {
        {
            // take iznosi dete i ostavlja praznu vezu. Desno ide prvo na
            // stek, pa je levo iznad njega i prvo će biti skinuto.
            let mut open = node.borrow_mut();
            stack.extend(open.right.take());
            stack.extend(open.left.take());
        }
        // Čvor postaje novi kraj, a dotadašnji kraj pokazuje na njega.
        if let Some(before) = last.replace(node.clone()) {
            before.borrow_mut().right = Some(node);
        }
    }
}
