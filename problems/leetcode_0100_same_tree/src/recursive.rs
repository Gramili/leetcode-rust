//! Rekurzija: koreni su isti, levi delovi su isti i desni delovi su isti.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_same_tree(
    // Prazno stablo je None.
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Stabla se samo gledaju, pa pomoćnoj funkciji stižu kao reference.
    fn same(p: &Tree, q: &Tree) -> bool {
        match (p, q) {
            // Dva prazna mesta su ista.
            (None, None) => true,
            (Some(p), Some(q)) => {
                // borrow daje pogled u čvor. Dok pogled traje, niko ne sme
                // da menja čvor, a ovde to niko ni ne pokušava.
                let (p, q) = (p.borrow(), q.borrow());
                // && staje na prvoj razlici, pa se ostatak ne obilazi.
                p.val == q.val
                    // Levo sa levim, a desno sa desnim.
                    && same(&p.left, &q.left)
                    && same(&p.right, &q.right)
            }
            // Čvor je samo na jednoj strani: oblik se razlikuje.
            _ => false,
        }
    }

    same(&p, &q)
}
