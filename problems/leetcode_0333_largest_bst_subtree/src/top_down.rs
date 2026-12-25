//! Od vrha: za svaki čvor pitaj da li je sve ispod njega stablo pretrage.
//! Vreme O(n · h), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Broj čvorova, ili None ako neki čvor izlazi iz svojih granica.
    fn size_within(spot: &Tree, low: i32, high: i32) -> Option<i32> {
        let Some(node) = spot else {
            return Some(0);
        };
        let node = node.borrow();
        // Obe granice su isključene, jer jednake vrednosti nisu dozvoljene.
        if node.val <= low || node.val >= high {
            return None;
        }
        // Upitnik prekida celu proveru čim jedna strana nije u redu.
        let left = size_within(&node.left, low, node.val)?;
        let right = size_within(&node.right, node.val, high)?;
        Some(left + right + 1)
    }

    fn largest(spot: &Tree) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        // Vrednosti su do 10^4, pa krajevi tipa znače "bez granice".
        if let Some(size) = size_within(spot, i32::MIN, i32::MAX) {
            // Sve ispod je manje od ovoga, pa tamo ne treba ni gledati.
            return size;
        }
        let node = node.borrow();
        largest(&node.left).max(largest(&node.right))
    }

    largest(&root)
}
