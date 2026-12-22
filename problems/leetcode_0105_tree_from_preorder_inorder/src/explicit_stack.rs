//! Sopstveni stek: na njemu čekaju čvorovi koji još nemaju desno dete.
//! Vreme O(n), dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn build_tree(
    // Redom: čvor, pa levo, pa desno.
    preorder: Vec<i32>,
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    let mut values = preorder.into_iter();
    let mut order = inorder.into_iter().peekable();

    // Prvi u preorderu je koren celog stabla.
    let root = Rc::new(RefCell::new(TreeNode::new(values.next()?)));
    let mut stack = vec![root.clone()];

    for val in values {
        let child = Rc::new(RefCell::new(TreeNode::new(val)));

        // Kad je na vrhu baš onaj koji je na redu u inorderu, levo od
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
            // Nov čvor ide desno od poslednjeg koji je skinut.
            parent.borrow_mut().right = Some(child.clone());
        } else if let Some(top) = stack.last() {
            // Niko nije skinut: vrh još čeka svoje levo podstablo.
            top.borrow_mut().left = Some(child.clone());
        }
        stack.push(child);
    }
    Some(root)
}
