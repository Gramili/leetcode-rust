//! Sopstveni stek: čvorovi kojima je levo podstablo u toku čekaju na steku.
//! Vreme O(n), dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn inorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    // Čvorovi u koje se ušlo, a nisu zapisani. Na vrhu je najdublji.
    let mut stack: Vec<Rc<RefCell<TreeNode>>> = Vec::new();
    // Koren podstabla koje je sledeće na redu.
    let mut current = root;

    loop {
        // Silazi levo dokle može. Svaki čvor usput čeka svoj red.
        while let Some(node) = current {
            // clone ovde ne kopira čvor, nego samo dodaje još jednog
            // vlasnika: poveća se brojač u Rc.
            current = node.borrow().left.clone();
            stack.push(node);
        }

        // Levo više nema ničega, pa je na redu onaj ko najkraće čeka.
        // Prazan stek ovde znači da je obiđeno celo stablo.
        let Some(node) = stack.pop() else {
            return out;
        };
        out.push(node.borrow().val);

        // Ostalo je desno podstablo. Ako je prazno, unutrašnja petlja se
        // neće ni izvršiti, i odmah se skida sledeći sa steka.
        current = node.borrow().right.clone();
    }
}
