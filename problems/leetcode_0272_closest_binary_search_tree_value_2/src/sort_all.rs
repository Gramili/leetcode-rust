//! Sve vrednosti u niz, pa uređivanje po udaljenosti od cilja. Red u stablu
//! se ne koristi.
//! Vreme O(n log n); memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {
    // Kojim redom se čvorovi obilaze ovde nije važno.
    let mut waiting: Vec<_> = root.into_iter().collect();
    let mut values = Vec::new();
    while let Some(node) = waiting.pop() {
        let node = node.borrow();
        values.push(node.val);
        waiting.extend(node.left.clone());
        waiting.extend(node.right.clone());
    }
    let away = |val: &i32| (f64::from(*val) - target).abs();
    // f64 nema potpun red, pa se ne može uređivati bez total_cmp.
    values.sort_unstable_by(|a, b| away(a).total_cmp(&away(b)));
    values.truncate(k as usize);
    values
}
