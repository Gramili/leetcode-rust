//! Doslovno po definiciji: za svaki čvor pregledaj oba njegova podstabla.
//! Vreme O(n²) u najgorem slučaju, dodatna memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Kraće ime za mesto u kom čvor možda stoji.
    type Link = Option<Rc<RefCell<TreeNode>>>;

    /// Da li svaka vrednost u podstablu ispunjava uslov?
    fn all(spot: &Link, test: &impl Fn(i32) -> bool) -> bool {
        // Prazno podstablo ispunjava svaki uslov: nema ko da ga prekrši.
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        test(node.val) && all(&node.left, test) && all(&node.right, test)
    }

    fn valid(spot: &Link) -> bool {
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        let val = node.val;
        // Nije dovoljno uporediti samo decu: i unuci moraju da budu na
        // pravoj strani. Zato se proverava celo levo i celo desno.
        all(&node.left, &|x| x < val)
            && all(&node.right, &|x| x > val)
            // Isto mora da važi i za svaki čvor ispod ovog.
            && valid(&node.left)
            && valid(&node.right)
    }

    valid(&root)
}
