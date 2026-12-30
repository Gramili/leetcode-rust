//! Rotacije udesno dok najmanji čvor ne dođe na vrh, pa odlazak u listu.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn tree_to_doubly_list(root: Tree) -> Tree {
    type Node = Rc<RefCell<TreeNode>>;

    // Vrh stabla koje je ostalo, i krajevi gotovog dela liste.
    let mut current = root;
    let mut first: Option<Node> = None;
    let mut last: Option<Node> = None;

    while let Some(node) = current {
        let left = node.borrow_mut().left.take();
        if let Some(left) = left {
            // Levo dete ide na vrh, a čvor silazi desno od njega. Ono
            // između njih menja roditelja; redosled ostaje isti.
            let between = left.borrow_mut().right.take();
            node.borrow_mut().left = between;
            left.borrow_mut().right = Some(node);
            current = Some(left);
            continue;
        }
        // Levo nema ničega: vrh je najmanji od svih preostalih.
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
