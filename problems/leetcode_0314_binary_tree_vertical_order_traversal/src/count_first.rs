//! Po nivoima u jedan spisak, pa razvrstavanje brojanjem po koloni.
//! Vreme O(n), memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    let Some(root) = root else { return Vec::new() };
    // Spisak je i red čekanja: ništa se ne briše, samo `head` ide napred.
    // Mesto za 100 čvorova odmah, jer ih po zadatku više i nema.
    let mut nodes = Vec::with_capacity(100);
    nodes.push((root, 0_i32));
    let (mut low, mut high) = (0, 0);
    let mut head = 0;
    while let Some((node, col)) = nodes.get(head) {
        head += 1;
        let col = *col;
        low = low.min(col);
        high = high.max(col);
        // Deca se prvo izvade, jer dok se čvor čita spisak ne sme da raste.
        let (left, right) = {
            let node = node.borrow();
            (node.left.clone(), node.right.clone())
        };
        nodes.extend(left.map(|left| (left, col - 1)));
        nodes.extend(right.map(|right| (right, col + 1)));
    }
    // Prvo se izbroji koliko koja kolona ima, pa svaka zauzme tačno toliko.
    let mut sizes = vec![0; (high - low + 1) as usize];
    for &(_, col) in &nodes {
        sizes[(col - low) as usize] += 1;
    }
    let mut columns: Vec<_> = sizes.into_iter().map(Vec::with_capacity).collect();
    // Spisak je po nivoima, sleva nadesno, i taj poredak ostaje u koloni.
    for (node, col) in nodes {
        columns[(col - low) as usize].push(node.borrow().val);
    }
    columns
}
