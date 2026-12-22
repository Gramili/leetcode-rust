//! Prvo spisak čvorova redom preorder, pa povezivanje.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn flatten(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    type Node = Rc<RefCell<TreeNode>>;

    /// Čvor, pa levo podstablo, pa desno. Stablo se ovde samo čita.
    fn collect(spot: &Option<Node>, nodes: &mut Vec<Node>) {
        let Some(node) = spot else {
            return;
        };
        // Prepisuje se veza ka čvoru, a ne vrednost: treba nam baš on.
        nodes.push(node.clone());
        let node = node.borrow();
        collect(&node.left, nodes);
        collect(&node.right, nodes);
    }

    let mut nodes = Vec::new();
    collect(root, &mut nodes);

    // Spisak drži svaki čvor u životu, pa stare veze smeju da nestanu
    // bilo kojim redom. Poslednji čvor nema para i već je list.
    for pair in nodes.windows(2) {
        let mut node = pair[0].borrow_mut();
        node.left = None;
        node.right = Some(pair[1].clone());
    }
}
