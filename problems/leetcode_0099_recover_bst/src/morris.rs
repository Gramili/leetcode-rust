//! Isti padovi, ali Morisovim obilaskom: bez rekurzije i bez steka.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    type Node = Rc<RefCell<TreeNode>>;

    let mut previous: Option<Node> = None;
    let mut wrong: Option<(Node, Node)> = None;
    let mut current = root.clone();

    while let Some(node) = current {
        let left = node.borrow().left.clone();
        if let Some(left) = left {
            // Najdesniji čvor levog podstabla. Petlja staje na praznoj
            // desnoj vezi, ili na niti koja se vraća baš u node.
            let mut last = left.clone();
            loop {
                let next = last.borrow().right.clone();
                match next {
                    Some(next) if !Rc::ptr_eq(&next, &node) => last = next,
                    _ => break,
                }
            }
            if last.borrow().right.is_none() {
                // Prvi dolazak: ostavi nit za povratak, pa siđi levo.
                last.borrow_mut().right = Some(node.clone());
                current = Some(left);
                continue;
            }
            // Drugi dolazak: levo je gotovo, pa se nit briše.
            last.borrow_mut().right = None;
        }

        // Ovde se čvorovi pojavljuju redom, od najmanjeg ka najvećem.
        current = node.borrow().right.clone();
        let before = previous.replace(node.clone());
        // Od prethodnog ostaje nešto samo ako je veći, dakle kod pada.
        let bigger = before.filter(|b| b.borrow().val > node.borrow().val);
        if let Some(before) = bigger {
            match &mut wrong {
                // Prvi pad: prevelik je onaj ispred.
                None => wrong = Some((before, node)),
                // Drugi pad: premali je onaj iza.
                Some((_, second)) => *second = node,
            }
        }
        // Posle drugog pada se zna sve, ali petlja ide dalje: prekid bi
        // u stablu ostavio niti koje još nisu obrisane.
    }

    if let Some((first, second)) = wrong {
        let mut first = first.borrow_mut();
        let mut second = second.borrow_mut();
        mem::swap(&mut first.val, &mut second.val);
    }
}
