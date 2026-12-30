//! Sopstveni stek: uz svaki čvor koji čeka stoji i oznaka da li je levo dete.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    let mut total = 0;
    // Čvor i odgovor na pitanje: da li je on levo dete?
    let mut stack: Vec<(Rc<RefCell<TreeNode>>, bool)> = Vec::new();
    // Koren nema roditelja, pa nije ničije levo dete.
    stack.extend(root.map(|root| (root, false)));

    while let Some((node, is_left)) = stack.pop() {
        let node = node.borrow();
        if is_left && node.left.is_none() && node.right.is_none() {
            total += node.val;
        }
        // Prazna deca se ne stavljaju, pa list ovde ne dodaje ništa.
        // clone pravi novog vlasnika, a ne kopiju čvora.
        if let Some(right) = &node.right {
            stack.push((right.clone(), false));
        }
        if let Some(left) = &node.left {
            stack.push((left.clone(), true));
        }
    }
    total
}
