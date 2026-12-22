//! Stek sa brojem: uz svaki čvor stoji broj koji su napisali njegovi preci.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_numbers(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Par: čvor, i broj sastavljen od cifara iznad njega.
    let mut stack = Vec::new();
    stack.extend(root.map(|root| (root, 0)));
    let mut total = 0;

    while let Some((node, above)) = stack.pop() {
        let node = node.borrow();
        let number = above * 10 + node.val;
        if node.left.is_none() && node.right.is_none() {
            // List: broj je gotov i ulazi u zbir.
            total += number;
        }
        // Levo dete ide poslednje, da bi bilo na vrhu.
        for child in [&node.right, &node.left].into_iter().flatten() {
            // Svako dete dobija svoju kopiju broja, pa ništa ne mora da se
            // briše kad se pređe u drugu granu.
            stack.push((child.clone(), number));
        }
    }
    total
}
