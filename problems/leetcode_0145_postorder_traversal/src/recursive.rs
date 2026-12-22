//! Rekurzija: obiđi levo podstablo, pa desno, i tek onda zapiši čvor.
//! Vreme O(n), dodatna memorija O(h), gde je h visina.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    // Pomoćna funkcija prima mesto u kom čvor možda stoji, pa nijedan Rc
    // ne mora da se kopira, i brojači vlasnika se ne diraju.
    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {
        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();

        // Prvo celo levo podstablo...
        visit(&node.left, out);
        // ...pa celo desno...
        visit(&node.right, out);
        // ...a čvor tek kad su oba deteta gotova.
        out.push(node.val);
    }

    // Jedan zajednički niz za sve pozive, da se brojevi ne prepisuju.
    let mut out = Vec::new();
    visit(&root, &mut out);
    out
}
