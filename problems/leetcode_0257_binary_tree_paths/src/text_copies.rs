//! Kopija teksta: svaki poziv pravi sopstveni tekst celog puta.
//! Vreme O(n · h), dodatna memorija O(h²), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {
    /// `path` je ceo tekst do ovog čvora, i sa njim samim.
    fn visit(node: &TreeNode, path: String, paths: &mut Vec<String>) {
        if node.left.is_none() && node.right.is_none() {
            // Tekst je već samo naš, pa ide u rezultat bez kopiranja.
            paths.push(path);
            return;
        }
        for child in [&node.left, &node.right].into_iter().flatten() {
            let child = child.borrow();
            // Nov tekst za svako dete: sve odozgo se prepisuje ponovo.
            visit(&child, format!("{path}->{}", child.val), paths);
        }
    }

    let mut paths = Vec::new();
    if let Some(root) = &root {
        let root = root.borrow();
        visit(&root, root.val.to_string(), &mut paths);
    }
    paths
}
