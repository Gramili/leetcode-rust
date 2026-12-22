//! Sopstveni stek: čvor se zapiše čim se skine, a deca idu na stek
//! obrnutim redom, desno pa levo. Vreme O(n), memorija O(h). Izabrano.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    // Podstabla koja čekaju. Na vrhu je ono koje dolazi prvo.
    // Prazan koren daje prazan stek, pa petlja ne krene ni jednom.
    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();

    while let Some(node) = stack.pop() {
        let node = node.borrow();
        // Ispred čvora ne dolazi niko iz njegovog podstabla, pa se
        // zapisuje odmah, bez čekanja.
        out.push(node.val);

        // Stek vraća obrnutim redom: ko poslednji uđe, prvi izlazi.
        // Desno dete zato ulazi prvo, da bi levo bilo obiđeno pre njega.
        // clone samo poveća brojač vlasnika u Rc.
        if let Some(right) = node.right.clone() {
            stack.push(right);
        }
        if let Some(left) = node.left.clone() {
            stack.push(left);
        }
    }
    out
}
