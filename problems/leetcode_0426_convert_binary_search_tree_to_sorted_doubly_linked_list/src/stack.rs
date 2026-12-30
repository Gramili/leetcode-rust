//! Obilazak sa stekom; svaki čvor se odmah veže iza prethodnog.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn tree_to_doubly_list(root: Tree) -> Tree {
    type Node = Rc<RefCell<TreeNode>>;

    // Čvorovi čije je levo podstablo u toku.
    let mut stack: Vec<Node> = Vec::new();
    let mut current = root;
    // Krajevi dosad napravljene liste.
    let mut first: Option<Node> = None;
    let mut last: Option<Node> = None;

    loop {
        // Levo dok može. Leva veza se pri tom prazni.
        while let Some(node) = current {
            current = node.borrow_mut().left.take();
            stack.push(node);
        }
        // Na vrhu je najmanji čvor koji još nije u listi.
        let Some(node) = stack.pop() else {
            break;
        };
        // Desno podstablo se iznosi pre nego što se veza prepiše.
        current = node.borrow_mut().right.take();
        // Dotadašnji kraj se iznosi iz `last`, pa prelazi u vezu unazad.
        match last.take() {
            Some(before) => {
                before.borrow_mut().right = Some(node.clone());
                node.borrow_mut().left = Some(before);
            }
            None => first = Some(node.clone()),
        }
        last = Some(node);
    }

    // Prazno stablo nema krajeve, pa ? odmah vraća None.
    let (first, last) = (first?, last?);
    // Kod jednog čvora je first isto što i last: jedan po jedan red.
    first.borrow_mut().left = Some(last.clone());
    last.borrow_mut().right = Some(first.clone());
    Some(first)
}
