//! Jedan spisak: svi čvorovi nivo po nivo, pa se nivoi čitaju od kraja.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order_bottom(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    // Iz spiska se ništa ne skida: pročitani čvorovi ostaju na mestu.
    let mut nodes: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    // Za svaki nivo mesto na kom počinje.
    let mut starts = Vec::new();
    let mut start = 0;

    // Nivo je deo spiska od start do kraja. Njegova deca se dodaju iza, pa
    // se dotadašnji kraj pamti kao početak sledećeg.
    while start < nodes.len() {
        starts.push(start);
        let end = nodes.len();
        for i in start..end {
            let node = Rc::clone(&nodes[i]);
            let node = node.borrow();
            nodes.extend(node.left.clone());
            nodes.extend(node.right.clone());
        }
        start = end;
    }

    // Sa kraja spiska se odseca po jedan nivo: prvo najdublji, na kraju
    // koren. Rezultat tako odmah nastaje u traženom redosledu.
    let value = |node: Rc<RefCell<TreeNode>>| node.borrow().val;
    let cut = |&start| nodes.drain(start..).map(value).collect();
    starts.iter().rev().map(cut).collect()
}
