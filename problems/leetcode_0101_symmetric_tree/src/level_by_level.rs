//! Nivo po nivo: svaki red stabla mora da se čita isto u oba smera.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Jedan nivo, sleva nadesno. U njemu su i prazna mesta.
    let mut level: Vec<Tree> = vec![root];
    while !level.is_empty() {
        // Prazno mesto postaje None, pa se vidi kao i svaka vrednost.
        let values: Vec<Option<i32>> = level
            .iter()
            .map(|spot| spot.as_ref().map(|node| node.borrow().val))
            .collect();
        // Isti red, pročitan s kraja na početak.
        if !values.iter().eq(values.iter().rev()) {
            return false;
        }

        // Sledeći nivo: levo i desno mesto svakog čvora. flatten preskače
        // prazna mesta, jer ona nemaju decu.
        let children = |node: &Rc<RefCell<TreeNode>>| {
            let node = node.borrow();
            [node.left.clone(), node.right.clone()]
        };
        level = level.iter().flatten().flat_map(children).collect();
    }
    true
}
