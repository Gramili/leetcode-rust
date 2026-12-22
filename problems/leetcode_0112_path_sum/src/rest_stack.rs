//! Stek sa ostatkom: uz svaki čvor stoji koliko je iznad njega ostalo.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {
    // Par: čvor, i koliko treba da se sabere od njega pa do lista.
    let mut stack = Vec::new();
    stack.extend(root.map(|root| (root, target_sum)));

    while let Some((node, rest)) = stack.pop() {
        let node = node.borrow();
        let rest = rest - node.val;
        if rest == 0 && node.left.is_none() && node.right.is_none() {
            // Put je nađen, a ono što još čeka na steku nije ni važno.
            return true;
        }
        // Levo dete ide poslednje, da bi bilo na vrhu.
        for child in [&node.right, &node.left].into_iter().flatten() {
            // Ostatak je broj, pa svako dete dobija svoju kopiju. Zato pri
            // povratku nema šta da se poništava.
            stack.push((child.clone(), rest));
        }
    }
    false
}
