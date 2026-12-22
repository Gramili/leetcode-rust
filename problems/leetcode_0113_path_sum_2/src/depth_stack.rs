//! Stek sa dubinom: pre upisa se put skrati na dužinu do roditelja.
//! Vreme O(n + h · K), dodatna memorija O(h), gde je K broj puteva.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {
    // Čvor koji čeka, broj njegovih predaka i koliko još treba sabrati.
    let mut stack = Vec::new();
    stack.extend(root.map(|root| (root, 0, target_sum)));
    let mut path = Vec::new();
    let mut found = Vec::new();

    while let Some((node, depth, rest)) = stack.pop() {
        let node = node.borrow();
        let rest = rest - node.val;
        // U nizu je put do prethodnog čvora. Prvih depth brojeva su preci
        // i ovog čvora, a sve iza toga je iz grane koja je gotova.
        path.truncate(depth);
        path.push(node.val);

        if rest == 0 && node.left.is_none() && node.right.is_none() {
            found.push(path.clone());
        }
        // Levo dete ide poslednje, da bi bilo na vrhu.
        for child in [&node.right, &node.left].into_iter().flatten() {
            stack.push((child.clone(), depth + 1, rest));
        }
    }
    found
}
