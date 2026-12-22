//! Obilazak po redu do čvora p, pa još jedan korak.
//! Vreme O(n) u najgorem slučaju; memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_successor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    let p = p?;
    // Čvorovi od kojih se otišlo levo, a još nisu na redu.
    let mut stack = Vec::new();
    let mut spot = root;
    let mut found = false;
    loop {
        while let Some(node) = spot {
            spot = node.borrow().left.clone();
            stack.push(node);
        }
        // Prazan stek je kraj obilaska: posle p nema nikoga.
        let node = stack.pop()?;
        if found {
            // Prethodni je bio p, pa je ovaj odgovor.
            return Some(node);
        }
        // Isti čvor, a ne samo ista vrednost.
        found = Rc::ptr_eq(&node, &p);
        spot = node.borrow().right.clone();
    }
}
