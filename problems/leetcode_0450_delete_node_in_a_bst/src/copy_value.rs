//! Rekurzija koja vraća nov koren. Čvor sa dva deteta se ne vadi, nego
//! dobija vrednost svog sledbenika, a briše se sledbenik.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Najmanja vrednost: levo dokle god može.
    fn smallest(node: &Rc<RefCell<TreeNode>>) -> i32 {
        let node = node.borrow();
        node.left.as_ref().map_or(node.val, smallest)
    }

    /// Prima podstablo i vraća isto to podstablo, bez ključa.
    fn remove(spot: Tree, key: i32) -> Tree {
        // Prazno mesto: ključa nema, i ništa se ne menja.
        let link = spot?;
        let mut node = link.borrow_mut();
        if key < node.val {
            // Dete se izvadi, obradi i vrati. Za to vreme je pozajmljen
            // samo ovaj čvor, a dete slobodno uzima svoju pozajmicu.
            node.left = remove(node.left.take(), key);
        } else if key > node.val {
            node.right = remove(node.right.take(), key);
        } else if node.left.is_none() {
            // Ovde upada i list: tada je i desno prazno.
            return node.right.take();
        } else if let Some(right) = &node.right {
            // Sledbenik je prvi veći, pa red ostaje ispravan.
            let next = smallest(right);
            node.val = next;
            // On nema levo dete, pa će se ovaj poziv završiti gore.
            node.right = remove(node.right.take(), next);
        } else {
            return node.left.take();
        }
        drop(node);
        Some(link)
    }

    remove(root, key)
}
