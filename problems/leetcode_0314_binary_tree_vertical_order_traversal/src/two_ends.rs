//! Po nivoima, a kolone stoje u redu koji raste na oba kraja: nova kolona je
//! uvek tik do postojeće. Vreme O(n), memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    let mut columns: VecDeque<Vec<i32>> = VecDeque::new();
    // Koliko je kolona dodato levo od korena; toliko je i mesto korena.
    let mut shift = 0;
    let mut queue: VecDeque<(Rc<RefCell<TreeNode>>, i32)> = VecDeque::with_capacity(100);
    queue.extend(root.map(|node| (node, 0)));
    while let Some((node, col)) = queue.pop_front() {
        let node = node.borrow();
        // Roditelj je bio ranije, u susednoj koloni. Zato nova kolona može
        // da nedostaje samo na jednom od krajeva, i to tačno jedna.
        if col + shift < 0 {
            columns.push_front(Vec::new());
            shift += 1;
        } else if (col + shift) as usize == columns.len() {
            columns.push_back(Vec::new());
        }
        columns[(col + shift) as usize].push(node.val);
        queue.extend(node.left.clone().map(|left| (left, col - 1)));
        queue.extend(node.right.clone().map(|right| (right, col + 1)));
    }
    columns.into()
}
