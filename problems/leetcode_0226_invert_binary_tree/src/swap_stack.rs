//! Spisak čvorova koji čekaju: uzmi bilo koji, zameni mu decu, dopiši ih.
//! Vreme O(n); memorija O(h), na heap-u umesto na stack-u programa.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
    // U spisku su samo čvorovi koji postoje, i svaki uđe tačno jednom.
    let mut waiting: Vec<Rc<RefCell<TreeNode>>> = root.iter().cloned().collect();
    while let Some(node) = waiting.pop() {
        let node = &mut *node.borrow_mut();
        std::mem::swap(&mut node.left, &mut node.right);
        // Pravi se još jedan vlasnik svakog deteta, a ne kopija podstabla.
        // Zato čvor može da se pusti pre nego što deca dođu na red.
        waiting.extend(node.left.clone());
        waiting.extend(node.right.clone());
    }
    root
}
