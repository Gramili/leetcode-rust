//! Okrenuta kopija: novo stablo u kom je levo ono što je bilo desno, a
//! polazno ostaje netaknuto. Vreme O(n); memorija O(n) za nove čvorove.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
    fn mirrored(node: &Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
        // Upitnik: odraz praznog mesta je prazno mesto.
        let node = node.as_ref()?.borrow();
        let copy = TreeNode {
            val: node.val,
            // Ništa se ne zamenjuje. Strane se ukrste već pri upisu, pa
            // novi čvor nijednog trenutka nema decu na pogrešnoj strani.
            left: mirrored(&node.right),
            right: mirrored(&node.left),
        };
        Some(Rc::new(RefCell::new(copy)))
    }
    mirrored(&root)
}
