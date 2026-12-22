//! Okrenuta kopija: napravi ogledalo celog stabla, pa ga uporedi sa njim.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_symmetric(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Novo stablo u kome su kod svakog čvora zamenjene strane.
    fn flipped(tree: &Tree) -> Tree {
        // Upitnik vraća None za prazno mesto: ogledalo praznog je prazno.
        let node = tree.as_ref()?.borrow();
        let mut copy = TreeNode::new(node.val);
        // Strane se menjaju, a svaki deo se i sam okrene.
        copy.left = flipped(&node.right);
        copy.right = flipped(&node.left);
        Some(Rc::new(RefCell::new(copy)))
    }

    // Poređenje prolazi kroz oba stabla: i oblik i vrednosti.
    flipped(&root) == root
}
