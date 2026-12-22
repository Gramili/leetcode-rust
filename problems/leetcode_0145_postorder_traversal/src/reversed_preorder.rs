//! Obrnut obilazak: redom čvor, desno, levo, pa se ceo niz okrene.
//! Vreme O(n), dodatna memorija O(h) za stek. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    // Podstabla koja čekaju; prazan koren daje prazan stek.
    let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();

    // Isto kao preorder, samo sa zamenjenim stranama: čvor, desno, levo.
    // Pročitan od kraja, taj niz je tačno levo, desno, čvor.
    while let Some(node) = stack.pop() {
        let node = node.borrow();
        out.push(node.val);
        // Levo ulazi prvo, pa izlazi poslednje: desno se obiđe pre njega.
        if let Some(left) = node.left.clone() {
            stack.push(left);
        }
        if let Some(right) = node.right.clone() {
            stack.push(right);
        }
    }

    // Jedan prolaz kroz gotov niz, zamena parova sa oba kraja.
    out.reverse();
    out
}
