//! Sopstveni stek, oba niza od kraja: čekaju čvorovi bez levog deteta.
//! Vreme O(n), dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn build_tree(
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
    // Redom: levo, pa desno, pa čvor.
    postorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Otpozadi je postorder: koren, desno, levo.
    let mut values = postorder.into_iter().rev();
    let mut order = inorder.into_iter().rev().peekable();

    let root = Rc::new(RefCell::new(TreeNode::new(values.next()?)));
    let mut stack = vec![root.clone()];

    for val in values {
        let child = Rc::new(RefCell::new(TreeNode::new(val)));

        // Kad je na vrhu baš onaj koji je na redu u inorderu, desno od
        // njega je gotovo. Skida se, i pita se isto za sledećeg na vrhu.
        let mut parent = None;
        while let Some(top) = stack.last() {
            if order.peek() != Some(&top.borrow().val) {
                break;
            }
            parent = stack.pop();
            order.next();
        }

        if let Some(parent) = parent {
            // Nov čvor ide levo od poslednjeg koji je skinut.
            parent.borrow_mut().left = Some(child.clone());
        } else if let Some(top) = stack.last() {
            // Niko nije skinut: vrh još čeka svoje desno podstablo.
            top.borrow_mut().right = Some(child.clone());
        }
        stack.push(child);
    }
    Some(root)
}
