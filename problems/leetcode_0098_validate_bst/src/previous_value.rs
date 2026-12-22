//! Obilazak po redu uz pamćenje samo prethodne vrednosti.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Kraće ime za mesto u kom čvor možda stoji.
    type Link = Option<Rc<RefCell<TreeNode>>>;

    /// Vraća false čim naiđe na vrednost koja nije veća od prethodne.
    fn grows(spot: &Link, previous: &mut Option<i32>) -> bool {
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();

        // Prvo levo podstablo. Posle njega je u previous njegova najveća
        // vrednost, a ona mora da bude manja od ovog čvora.
        grows(&node.left, previous)
            // replace upiše novu vrednost, a vrati staru. Prvi čvor nema
            // prethodnika, i tada je odgovor da je sve u redu.
            && previous.replace(node.val).is_none_or(|p| p < node.val)
            // && ne računa desnu stranu ako je leva već false, pa se od
            // prve greške više ništa ne obilazi.
            && grows(&node.right, previous)
    }

    grows(&root, &mut None)
}
