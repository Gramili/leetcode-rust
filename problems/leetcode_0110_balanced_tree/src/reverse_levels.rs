//! Spisak po nivoima, pa unazad: deca se računaju pre roditelja.
//! Vreme O(n), dodatna memorija O(n), bez rekurzije.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_balanced(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Svi čvorovi po nivoima, i uz svakog mesto roditelja na spisku i
    // strana na kojoj visi. Koren roditelja nema, pa stoji (0, 0).
    let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut parents = vec![(0, 0)];
    let mut at = 0;
    while at < order.len() {
        // Spisak raste dok se čita, pa se čvor uzima kao posebna veza.
        let node = order[at].clone();
        let node = node.borrow();
        for (side, child) in [&node.left, &node.right].into_iter().enumerate() {
            if let Some(child) = child {
                order.push(child.clone());
                parents.push((at, side));
            }
        }
        at += 1;
    }

    // Visine levog i desnog podstabla svakog čvora; prazno ostaje 0.
    let mut heights = vec![[0_i32, 0]; order.len()];
    // Dete je na spisku uvek iza roditelja. Zato su u čitanju od kraja
    // obe visine upisane pre nego što čvor dođe na red.
    for at in (0..order.len()).rev() {
        let [left, right] = heights[at];
        if left.abs_diff(right) > 1 {
            return false;
        }
        let (parent, side) = parents[at];
        // Koren upisuje u sopstveni red, ali tada je sve već pročitano.
        heights[parent][side] = 1 + left.max(right);
    }
    true
}
