//! Rekurzija: obiđi levo podstablo, zapiši čvor, obiđi desno podstablo.
//! Vreme O(n), dodatna memorija O(h), gde je h visina. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    // Pomoćna funkcija dobija referencu na mesto u kom čvor možda stoji.
    // Tako se nijedan Rc ne kopira, a brojači vlasnika ostaju netaknuti.
    fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {
        // Prazno mesto: ispod njega nema ničega, i tu rekurzija staje.
        let Some(node) = spot else {
            return;
        };
        // Čvor se pozajmljuje samo za čitanje, i to do kraja poziva.
        // Istovremenih čitanja sme da bude koliko god treba.
        let node = node.borrow();

        // Sve što je levo dolazi pre ovog čvora...
        visit(&node.left, out);
        // ...zatim on sam...
        out.push(node.val);
        // ...a tek onda sve što je desno.
        visit(&node.right, out);
    }

    // Svi pozivi dopisuju u isti niz. Da svaki vraća svoj, isti brojevi bi
    // se prepisivali na svakom nivou stabla.
    let mut out = Vec::new();
    visit(&root, &mut out);
    out
}
