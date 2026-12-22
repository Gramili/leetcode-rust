//! Desno podstablo se okači na kraj levog, pa levo pređe na desnu stranu.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    let mut current = root.clone();

    while let Some(node) = current {
        let mut open = node.borrow_mut();
        // Bez levog deteta je čvor već u redu, pa se samo ide dalje.
        if let Some(left) = open.left.take() {
            if let Some(right) = open.right.take() {
                // Poslednji u levom podstablu: udesno dok god ima kuda.
                let mut last = left.clone();
                loop {
                    let next = last.borrow().right.clone();
                    match next {
                        Some(next) => last = next,
                        None => break,
                    }
                }
                // U redosledu preorder desno podstablo ide baš iza njega.
                last.borrow_mut().right = Some(right);
            }
            open.right = Some(left);
        }
        // Ovaj čvor je gotov. Sledeći u listi je njegovo desno dete.
        current = open.right.clone();
    }
}
