//! Skidanje listova: krug po krug se zaista brišu svi listovi iz stabla.
//! Vreme O(n · h), dodatna memorija O(h), gde je h visina stabla.

use std::cell::RefCell;
use std::rc::Rc;

use leetcode_types::TreeNode;

pub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    /// Obriše sve listove ispod ovog mesta i upiše njihove vrednosti.
    fn strip(spot: &mut Option<Rc<RefCell<TreeNode>>>, leaves: &mut Vec<i32>) {
        let Some(link) = spot else { return };
        let mut node = link.borrow_mut();
        if node.left.is_none() && node.right.is_none() {
            leaves.push(node.val);
            // Pozajmica mora da prestane pre nego što se čvor obriše.
            drop(node);
            *spot = None;
            // Izlazi se odmah: ko sada postane list, čeka sledeći krug.
            return;
        }
        strip(&mut node.left, leaves);
        strip(&mut node.right, leaves);
    }

    let mut root = root;
    let mut rounds = Vec::new();
    while root.is_some() {
        // Svaki krug kreće od korena, kroz sve što je još ostalo.
        let mut leaves = Vec::new();
        strip(&mut root, &mut leaves);
        rounds.push(leaves);
    }
    rounds
}
