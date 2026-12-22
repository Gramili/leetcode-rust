//! Nivo po nivo: uporedi ceo red oba stabla, pa siđi na sledeći.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_same_tree(
    // Prazno stablo je None.
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Vrednosti jednog nivoa; prazno mesto ostaje None i tako se vidi.
    fn values(level: &[Tree]) -> Vec<Option<i32>> {
        level
            .iter()
            .map(|spot| spot.as_ref().map(|node| node.borrow().val))
            .collect()
    }

    /// Sledeći nivo: levo i desno mesto svakog čvora. flatten preskače
    /// prazna mesta, jer ona nemaju decu.
    fn below(level: &[Tree]) -> Vec<Tree> {
        let children = |node: &Rc<RefCell<TreeNode>>| {
            let node = node.borrow();
            [node.left.clone(), node.right.clone()]
        };
        level.iter().flatten().flat_map(children).collect()
    }

    let (mut left, mut right) = (vec![p], vec![q]);
    // Nivoi su uvek iste dužine, jer su im prethodnici bili jednaki.
    while !left.is_empty() {
        if values(&left) != values(&right) {
            return false;
        }
        (left, right) = (below(&left), below(&right));
    }
    true
}
