//! Morisov obilazak: put nazad se privremeno upisuje u prazne desne veze,
//! a čvor se zapisuje pri prvom dolasku. Vreme O(n), dodatna memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn preorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    let mut current = root;

    while let Some(node) = current {
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            // Levo nema ničega: čvor se zapisuje i ide se desno. Desna
            // veza je ili pravo dete, ili nit nazad do pretka.
            out.push(node.borrow().val);
            current = node.borrow().right.clone();
            continue;
        };

        // Prethodnik: najdesniji čvor levog podstabla. Posle njega se
        // obilazak nastavlja desnim podstablom čvora node.
        let mut last = left.clone();
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno; ptr_eq poredi adrese, ne vrednosti.
                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,
                // Drugi dolazak: čvor je već zapisan. Nit se briše, i
                // prelazi se na desno podstablo.
                Some(_) => {
                    last.borrow_mut().right = None;
                    current = node.borrow().right.clone();
                    break;
                }
                // Prvi dolazak: baš sada je čvor na redu. Ostavi nit,
                // pa siđi levo.
                None => {
                    out.push(node.borrow().val);
                    last.borrow_mut().right = Some(node.clone());
                    current = Some(left);
                    break;
                }
            }
        }
    }
    out
}
