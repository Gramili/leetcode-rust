//! Po nivoima, sa uređenom mapom od kolone do spiska vrednosti.
//! Vreme O(n log n) kad je kolona mnogo, memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::{BTreeMap, VecDeque};
use std::rc::Rc;

pub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    // Uređena mapa: kolone na kraju izlaze od najmanje ka najvećoj.
    let mut columns: BTreeMap<i32, Vec<i32>> = BTreeMap::new();
    let mut queue: VecDeque<(Rc<RefCell<TreeNode>>, i32)> = VecDeque::with_capacity(100);
    queue.extend(root.map(|node| (node, 0)));
    while let Some((node, col)) = queue.pop_front() {
        let node = node.borrow();
        // Red ide odozgo nadole i sleva nadesno, pa je i svaki spisak
        // odmah u traženom poretku.
        columns.entry(col).or_default().push(node.val);
        queue.extend(node.left.clone().map(|left| (left, col - 1)));
        queue.extend(node.right.clone().map(|right| (right, col + 1)));
    }
    columns.into_values().collect()
}
