//! Rekurzija: leva i desna strana su ogledalo ako su im iste vrednosti i
//! ako su im deca ogledalo, ukršteno. Vreme O(n), dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Da li je b slika stabla a u ogledalu?
    fn mirror(a: &Tree, b: &Tree) -> bool {
        match (a, b) {
            // Dva prazna mesta se poklapaju.
            (None, None) => true,
            (Some(a), Some(b)) => {
                let (a, b) = (a.borrow(), b.borrow());
                // && staje na prvoj razlici, pa se ostatak ne obilazi.
                a.val == b.val
                    // Ukršteno: spoljašnje dete sa spoljašnjim...
                    && mirror(&a.left, &b.right)
                    // ...a unutrašnje sa unutrašnjim.
                    && mirror(&a.right, &b.left)
            }
            // Čvor postoji samo sa jedne strane ose.
            _ => false,
        }
    }

    let Some(root) = root else {
        return true;
    };
    // Koren leži na osi, pa se porede samo njegova leva i desna strana.
    let root = root.borrow();
    mirror(&root.left, &root.right)
}
