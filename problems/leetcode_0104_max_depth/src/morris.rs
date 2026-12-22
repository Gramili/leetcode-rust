//! Morisov obilazak: put nazad je upisan u stablo, a dubina se broji usput.
//! Vreme O(n), dodatna memorija O(1), a stablo na kraju ostaje isto.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    let mut current = root;
    // Dubina tekućeg čvora i najveća viđena.
    let (mut depth, mut deepest) = (1, 0);

    while let Some(node) = current {
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            // Najdublji čvor je list, dakle nema levo dete. Zato je
            // dovoljno da se dubina gleda samo ovde.
            deepest = deepest.max(depth);
            // Desna veza je ili dete ili nit; za nit se broj ispravlja
            // kasnije, kad se na drugom kraju prepozna.
            current = node.borrow().right.clone();
            depth += 1;
            continue;
        };

        // Najdesniji čvor levog podstabla, i koliko je on ispod node.
        let mut last = left.clone();
        let mut below = 1;
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno. ptr_eq poredi adrese, a ne vrednosti.
                Some(next) if !Rc::ptr_eq(&next, &node) => {
                    last = next;
                    below += 1;
                }
                // Nit postoji, dakle došlo se kroz nju. Brojač je zato za
                // below + 1 veći od prave dubine.
                Some(_) => {
                    last.borrow_mut().right = None;
                    depth -= below + 1;
                    // Dalje se ide u desno dete, koje je za jedan dublje.
                    current = node.borrow().right.clone();
                    depth += 1;
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    current = Some(left);
                    depth += 1;
                    break;
                }
            }
        }
    }
    deepest
}
