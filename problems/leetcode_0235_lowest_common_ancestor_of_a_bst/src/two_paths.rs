//! Put od korena do p i put do q, pa poslednji čvor koji im je zajednički.
//! Vreme O(h), memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Obična pretraga za jednu vrednost, koja usput zapiše svaki čvor.
    fn path_to(root: &Tree, wanted: i32) -> Vec<Rc<RefCell<TreeNode>>> {
        let mut path = Vec::new();
        let mut spot = root.clone();
        while let Some(node) = spot {
            let val = node.borrow().val;
            spot = if wanted < val {
                node.borrow().left.clone()
            } else if wanted > val {
                node.borrow().right.clone()
            } else {
                // I sam traženi čvor ide u put: predak je samom sebi.
                None
            };
            path.push(node);
        }
        path
    }

    let to_p = path_to(&root, p?.borrow().val);
    let to_q = path_to(&root, q?.borrow().val);
    // Putevi kreću iz istog korena. Dok su isti, predak je zajednički, a
    // kad se jednom razdvoje, više se ne sastaju.
    to_p.into_iter()
        .zip(to_q)
        .take_while(|(a, b)| Rc::ptr_eq(a, b))
        .last()
        .map(|(shared, _)| shared)
}
