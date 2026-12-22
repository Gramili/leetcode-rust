//! Stek parova: na steku su mesta koja u ogledalu treba da se poklope.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Prazno stablo nema šta da naruši.
    let Some(root) = root else {
        return true;
    };
    // Koren je sam sebi par, pa se kreće od njegove dece.
    let root = root.borrow();
    let mut pairs = vec![(root.left.clone(), root.right.clone())];

    while let Some(pair) = pairs.pop() {
        match pair {
            // Oba mesta su prazna, pa iza njih nema ničega.
            (None, None) => {}
            (Some(a), Some(b)) => {
                let (a, b) = (a.borrow(), b.borrow());
                if a.val != b.val {
                    return false;
                }
                // Unutrašnja deca gledaju jedno u drugo, a spoljašnja su
                // najdalje od ose. Spoljašnji par ide na vrh.
                pairs.push((a.right.clone(), b.left.clone()));
                pairs.push((a.left.clone(), b.right.clone()));
            }
            // Čvor postoji samo sa jedne strane ose.
            _ => return false,
        }
    }

    // Nijedan par nije bio različit.
    true
}
