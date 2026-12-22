//! Morisov obilazak: zbir se pri povratku ispravi za preskočene čvorove.
//! Vreme O(n), dodatna memorija O(1), a stablo na kraju ostaje isto.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {
    let mut current = root;
    // Zbir od korena do mesta odakle se došlo u tekući čvor.
    let mut sum = 0;
    let mut found = false;

    while let Some(node) = current {
        let val = node.borrow().val;
        let right = node.borrow().right.clone();
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            sum += val;
            // Bez obe veze je samo poslednji čvor obilaska. Ostali listovi
            // ovde imaju nit, pa se proveravaju na njenom drugom kraju.
            found |= right.is_none() && sum == target_sum;
            current = right;
            continue;
        };

        // Najdesniji čvor levog podstabla, i zbir od left do njega.
        let mut last = left.clone();
        let mut below = left.borrow().val;
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno. ptr_eq poredi adrese, ne vrednosti.
                Some(next) if !Rc::ptr_eq(&next, &node) => {
                    below += next.borrow().val;
                    last = next;
                }
                // Nit postoji, dakle došlo se iz čvora last, i sum je zbir
                // celog puta do njega. Sada se vidi i da li je on list.
                Some(_) => {
                    found |= last.borrow().left.is_none() && sum == target_sum;
                    last.borrow_mut().right = None;
                    // Vrati se na zbir do čvora node, pa nastavi desno.
                    sum -= below;
                    current = right;
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    sum += val;
                    current = Some(left);
                    break;
                }
            }
        }
    }
    // Petlja ide do kraja i kad je put nađen, da bi sve niti bile obrisane.
    found
}
