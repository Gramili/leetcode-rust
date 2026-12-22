//! Jedan obilazak po redu: nađi mesta gde niz opada, pa zameni dva čvora.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    // Kraća imena: sam čvor, mesto u kom čvor možda stoji, i dva krivca.
    type Node = Rc<RefCell<TreeNode>>;
    type Link = Option<Node>;
    type Pair = Option<(Node, Node)>;

    fn visit(spot: &Link, previous: &mut Link, wrong: &mut Pair) {
        let Some(node) = spot else {
            return;
        };
        visit(&node.borrow().left, previous, wrong);

        // replace upiše ovaj čvor kao prethodni, a vrati onaj pre njega.
        let before = previous.replace(node.clone());
        // U ispravnom stablu bi prethodni uvek bio manji. filter zadrži
        // samo onog koji je veći, a to znači da niz ovde opada.
        let bigger = before.filter(|b| b.borrow().val > node.borrow().val);
        if let Some(before) = bigger {
            match wrong {
                // Prvi pad: prevelik je onaj ispred, dakle before. Drugi
                // krivac je za sada ovaj čvor, jer možda drugog pada
                // neće ni biti.
                None => *wrong = Some((before, node.clone())),
                // Drugi pad: premali je onaj iza, dakle ovaj čvor.
                Some((_, second)) => *second = node.clone(),
            }
        }

        visit(&node.borrow().right, previous, wrong);
    }

    let mut wrong = None;
    visit(root, &mut None, &mut wrong);

    if let Some((first, second)) = wrong {
        // Čvorovi ostaju gde jesu. Mesta menjaju samo vrednosti u njima.
        let mut first = first.borrow_mut();
        let mut second = second.borrow_mut();
        mem::swap(&mut first.val, &mut second.val);
    }
}
