//! Morisov obilazak: jedan broj za celo stablo, a pri povratku kroz nit
//! se sa njegovog kraja skine onoliko cifara koliko je preskočeno.
//! Vreme O(n), dodatna memorija O(1), a stablo na kraju ostaje isto.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    let mut current = root;
    // Broj od korena do mesta odakle se došlo u tekući čvor.
    let mut number = 0;
    let mut total = 0;

    while let Some(node) = current {
        let val = node.borrow().val;
        let right = node.borrow().right.clone();
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            number = number * 10 + val;
            // Bez obe veze je samo poslednji čvor obilaska. Ostali listovi
            // ovde imaju nit, pa se broje na njenom drugom kraju.
            if right.is_none() {
                total += number;
            }
            current = right;
            continue;
        };

        // Najdesniji čvor levog podstabla, i koliko je cifara od left do
        // njega: toliko mesta treba skinuti pri povratku.
        let mut last = left.clone();
        let mut shift = 10;
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno. ptr_eq poredi adrese, ne vrednosti.
                Some(next) if !Rc::ptr_eq(&next, &node) => {
                    shift *= 10;
                    last = next;
                }
                // Nit postoji, dakle došlo se iz čvora last, i number je
                // ceo broj do njega. Sada se vidi i da li je on list.
                Some(_) => {
                    if last.borrow().left.is_none() {
                        total += number;
                    }
                    last.borrow_mut().right = None;
                    // Skini cifre ispod čvora node, pa nastavi desno.
                    number /= shift;
                    current = right;
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    number = number * 10 + val;
                    current = Some(left);
                    break;
                }
            }
        }
    }
    total
}
