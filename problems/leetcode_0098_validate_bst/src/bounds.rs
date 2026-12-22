//! Granice odozgo: svaki čvor dobija interval u kom mora da bude.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Kraće ime za mesto u kom čvor možda stoji.
    type Link = Option<Rc<RefCell<TreeNode>>>;

    // Obe granice su isključene: dozvoljeno je low < vrednost < high.
    // Tip je i64, jer čvor sme da bude i najmanji i najveći i32, pa u i32
    // ne postoji broj koji bi značio "bez granice".
    fn valid(spot: &Link, low: i64, high: i64) -> bool {
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        let val = i64::from(node.val);

        // Granice su postavili svi preci, ne samo roditelj. Jedno
        // poređenje sa njima zato zamenjuje pregled celog podstabla.
        low < val
            && val < high
            // Levo mora da bude manje od čvora, a donja granica ostaje.
            && valid(&node.left, low, val)
            // Desno mora da bude veće, a gornja granica ostaje.
            && valid(&node.right, val, high)
    }

    valid(&root, i64::MIN, i64::MAX)
}
