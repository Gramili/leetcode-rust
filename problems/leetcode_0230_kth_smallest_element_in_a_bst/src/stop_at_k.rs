//! Obilazak po redu koji stane čim izbroji k čvorova.
//! Vreme O(h + k); memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {
    // Some znači da je odgovor nađen, a None da treba nastaviti dalje.
    fn find(node: &Option<Rc<RefCell<TreeNode>>>, left: &mut i32) -> Option<i32> {
        // Na praznom mestu nema koga da se broji.
        let node = node.as_ref()?.borrow();
        // Prvo sve manje. Ako je odgovor tamo, odmah se vraća naviše, a
        // ovaj čvor i njegovo desno podstablo se ne diraju.
        let found = find(&node.left, left);
        if found.is_some() {
            return found;
        }
        // Tek sada je na redu ovaj čvor.
        *left -= 1;
        if *left == 0 {
            return Some(node.val);
        }
        find(&node.right, left)
    }

    let mut left = k;
    find(&root, &mut left).expect("k je od 1 do broja čvorova")
}
