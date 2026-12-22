//! Rekurzija niz levu granu: prvo se okrene sve ispod levog deteta, pa
//! se pri povratku levo dete preveže iznad svog roditelja.
//! Vreme O(n), dodatna memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn upside_down_binary_tree(
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    fn flip(node: Rc<RefCell<TreeNode>>) -> Rc<RefCell<TreeNode>> {
        // Bez levog deteta je ovo dno leve grane: ono postaje novi koren.
        let Some(left) = node.borrow_mut().left.take() else {
            return node;
        };
        // Ispod levog deteta se sve okrene pre ovog čvora.
        let new_root = flip(Rc::clone(&left));
        // Levo dete je sada najniži čvor na desnoj ivici novog stabla.
        // Brat mu postaje levo dete, a roditelj desno.
        let mut child = left.borrow_mut();
        child.left = node.borrow_mut().right.take();
        child.right = Some(node);
        drop(child);
        new_root
    }

    root.map(flip)
}
