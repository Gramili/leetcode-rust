//! Rekurzija: zapiši čvor, obiđi levo podstablo, pa desno.
//! Vreme O(n), dodatna memorija O(h), gde je h visina.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    // Pomoćna funkcija prima mesto u kom čvor možda stoji, pa nijedan Rc
    // ne mora da se kopira, i brojači vlasnika se ne diraju.
    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {
        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();

        // Čvor ide prvi, čim se do njega stigne...
        out.push(node.val);
        // ...zatim sve što je levo...
        visit(&node.left, out);
        // ...pa sve što je desno.
        visit(&node.right, out);
    }

    // Jedan zajednički niz za sve pozive, da se brojevi ne prepisuju.
    let mut out = Vec::new();
    visit(&root, &mut out);
    out
}
