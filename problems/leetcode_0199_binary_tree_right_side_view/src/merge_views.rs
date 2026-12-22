//! Od dece ka roditelju: pogled na stablo je pogled na desno podstablo, a
//! ispod njega ono što iz levog viri dublje.
//! Vreme O(n); memorija O(n) za poglede koji čekaju da budu spojeni.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    // Pogled na podstablo, zapisan odozdo: najdublji nivo je prvi, a koren
    // podstabla poslednji. Tako se roditelj dodaje na kraj, bez pomeranja.
    fn view_of(node: &Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
        let Some(node) = node else {
            return Vec::new();
        };
        let node = node.borrow();
        let right = view_of(&node.right);
        let mut view = view_of(&node.left);
        if view.len() > right.len() {
            // Levo je dublje. Ostaje samo deo ispod dna desnog podstabla,
            // a gornje nivoe zaklanja desno.
            view.truncate(view.len() - right.len());
            view.extend(right);
        } else {
            // Desno je bar jednako duboko, pa se od levog ne vidi ništa.
            view = right;
        }
        view.push(node.val);
        view
    }

    let mut view = view_of(&root);
    // Zadatak traži redosled od korena naniže.
    view.reverse();
    view
}
