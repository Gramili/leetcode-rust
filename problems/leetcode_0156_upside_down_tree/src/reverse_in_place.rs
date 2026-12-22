//! Leva grana se obrne u hodu, kao povezana lista: svaki čvor dobija
//! prethodnika za desno dete i brata prethodnika za levo.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn upside_down_binary_tree(
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Okrenuti deo, gore u starom stablu, a dole u novom.
    let mut done: Option<Rc<RefCell<TreeNode>>> = None;
    // Desni sin poslednjeg okrenutog: čeka da postane levo dete.
    let mut waiting: Option<Rc<RefCell<TreeNode>>> = None;
    let mut current = root;

    while let Some(node) = current {
        let mut open = node.borrow_mut();
        // Ostatak grane se odmah sačuva, pre nego što se veze prepišu.
        current = open.left.take();
        let own_right = open.right.take();
        open.left = waiting.take();
        open.right = done.take();
        waiting = own_right;
        drop(open);
        // Ovaj čvor je sada koren okrenutog dela.
        done = Some(node);
    }
    done
}
