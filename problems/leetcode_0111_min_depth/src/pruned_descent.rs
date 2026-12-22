//! Silazak sa granicom: ne ide se dublje od najbližeg lista do sada.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn min_depth(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// `depth` je dubina čvora `node`, uvek manja od `best`.
    fn visit(node: &Rc<RefCell<TreeNode>>, depth: i32, best: &mut i32) {
        let node = node.borrow();
        if node.left.is_none() && node.right.is_none() {
            // Do lista se stiže samo ako je bliži od prethodnog.
            *best = depth;
            return;
        }
        for child in [&node.left, &node.right].into_iter().flatten() {
            // Granica se čita pre svakog deteta, jer ju je levo podstablo
            // možda upravo spustilo.
            if depth + 1 < *best {
                visit(child, depth + 1, best);
            }
        }
    }

    // Prazno stablo nema list, pa bi ispod ostao najveći mogući broj.
    let Some(root) = root else {
        return 0;
    };
    let mut best = i32::MAX;
    visit(&root, 1, &mut best);
    best
}
