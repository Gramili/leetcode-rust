//! Ceo obilazak: prepiši stablo u uređen niz, pa uzmi k-ti član.
//! Vreme O(n); memorija O(n) za niz i O(h) za rekurziju.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {
    fn write_down(node: &Option<Rc<RefCell<TreeNode>>>, sorted: &mut Vec<i32>) {
        let Some(node) = node else { return };
        let node = node.borrow();
        // Levo je sve manje, a desno sve veće, pa niz nastaje već uređen.
        write_down(&node.left, sorted);
        sorted.push(node.val);
        write_down(&node.right, sorted);
    }

    let mut sorted = Vec::new();
    write_down(&root, &mut sorted);
    // Zadatak broji od 1, a niz od 0.
    sorted[k as usize - 1]
}
