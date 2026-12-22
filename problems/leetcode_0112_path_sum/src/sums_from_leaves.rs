//! Od dece ka roditelju: čvor vrati zbirove svih puteva ispod sebe.
//! Vreme O(n · h), dodatna memorija O(n), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {
    /// Po jedan zbir za svaki list ispod `node`, sleva nadesno.
    fn sums(node: &Rc<RefCell<TreeNode>>) -> Vec<i32> {
        let node = node.borrow();
        // Prazno mesto daje prazan spisak: kroz njega ne ide nijedan put.
        let mut all = node.left.as_ref().map_or(Vec::new(), sums);
        all.extend(node.right.iter().flat_map(sums));
        if all.is_empty() {
            // Ispod nema nijednog puta, dakle ovo je list.
            all.push(0);
        }
        // Svaki put odozdo se produžava za ovaj čvor. Zato se isti zbir
        // menja po jednom za svakog pretka svog lista.
        for sum in &mut all {
            *sum += node.val;
        }
        all
    }

    root.is_some_and(|root| sums(&root).contains(&target_sum))
}
