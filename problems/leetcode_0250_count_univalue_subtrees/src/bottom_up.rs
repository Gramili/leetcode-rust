//! Od dece ka roditelju: podstablo javi da li je celo jednako roditelju.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Da li svi čvorovi ovde imaju baš vrednost roditelja? Usput broji.
    fn matches_parent(spot: &Tree, parent: i32, count: &mut i32) -> bool {
        // Prazno mesto nikome ne smeta.
        let Some(node) = spot else {
            return true;
        };
        let node = node.borrow();
        // Oba poziva moraju da se izvrše, i kad je prvi odgovor loš: desno
        // može da bude onih koje treba izbrojati. Zato dve promenljive.
        let left = matches_parent(&node.left, node.val, count);
        let right = matches_parent(&node.right, node.val, count);
        if left && right {
            *count += 1;
            // Ovde je sve isto. Roditelja zanima da li je i kao kod njega.
            return node.val == parent;
        }
        false
    }

    let mut count = 0;
    // Koren nema roditelja. Zadata nula ne utiče na broj, samo na odgovor
    // koji se ovde ne koristi.
    matches_parent(&root, 0, &mut count);
    count
}
