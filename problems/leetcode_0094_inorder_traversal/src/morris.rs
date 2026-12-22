//! Morisov obilazak: put nazad se privremeno upisuje u prazne desne veze.
//! Vreme O(n), dodatna memorija O(1), a stablo na kraju ostaje kakvo je bilo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    let mut current = root;

    while let Some(node) = current {
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            // Levo nema ničega, pa je čvor odmah na redu. Desna veza vodi
            // ili u desno podstablo, ili kroz nit nazad do pretka.
            out.push(node.borrow().val);
            current = node.borrow().right.clone();
            continue;
        };

        // Prethodnik: najdesniji čvor levog podstabla. On se u rezultatu
        // nalazi tačno ispred čvora node, a desna veza mu je prazna.
        let mut last = left.clone();
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno. ptr_eq poredi adrese čvorova, jer
                // ista vrednost sme da stoji u više njih.
                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,
                // Nit već postoji, dakle levo podstablo je obiđeno.
                // Nit se briše, čvor se zapisuje, i ide se desno.
                Some(_) => {
                    last.borrow_mut().right = None;
                    out.push(node.borrow().val);
                    current = node.borrow().right.clone();
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    current = Some(left);
                    break;
                }
            }
        }
    }
    out
}
