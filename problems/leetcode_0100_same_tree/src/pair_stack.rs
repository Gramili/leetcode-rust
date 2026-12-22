//! Stek parova: na steku su mesta koja tek treba uporediti.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_same_tree(
    // Prazno stablo je None.
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> bool {
    // Par su dva mesta koja se u stablima nalaze na istom putu od korena.
    let mut pairs = vec![(p, q)];

    while let Some(pair) = pairs.pop() {
        match pair {
            // Oba mesta su prazna, pa iza njih nema ničega.
            (None, None) => {}
            (Some(p), Some(q)) => {
                let (p, q) = (p.borrow(), q.borrow());
                if p.val != q.val {
                    return false;
                }
                // clone ne kopira čvor, nego pravi još jednu vezu ka njemu.
                // Desni par ide prvi, da bi levi bio na vrhu.
                pairs.push((p.right.clone(), q.right.clone()));
                pairs.push((p.left.clone(), q.left.clone()));
            }
            // Čvor je samo na jednoj strani: oblik se razlikuje.
            _ => return false,
        }
    }

    // Nijedan par nije bio različit.
    true
}
