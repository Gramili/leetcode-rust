//! Prvo spisak čvorova po veličini, pa povezivanje u krug.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn tree_to_doubly_list(root: Tree) -> Tree {
    type Node = Rc<RefCell<TreeNode>>;

    /// Levo podstablo, čvor, desno podstablo. Stablo se samo čita.
    fn collect(spot: &Option<Node>, nodes: &mut Vec<Node>) {
        let Some(node) = spot else {
            return;
        };
        let open = node.borrow();
        collect(&open.left, nodes);
        // U spisak ide veza ka čvoru, a ne njegova vrednost.
        nodes.push(node.clone());
        collect(&open.right, nodes);
    }

    let mut nodes = Vec::new();
    collect(&root, &mut nodes);

    // Prvi sused para je na početku poslednji čvor, pa se krug sam
    // zatvori. Parovi su (poslednji, prvi), (prvi, drugi), i tako dalje.
    let mut before = nodes.last()?;
    for node in &nodes {
        // Dva odvojena reda: kod jednog čvora su oba kraja isti čvor.
        before.borrow_mut().right = Some(node.clone());
        node.borrow_mut().left = Some(before.clone());
        before = node;
    }
    nodes.first().cloned()
}
