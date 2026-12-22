//! Brojevi do lista: put je niz brojeva, a tekst nastaje tek na listu.
//! Vreme O(n + h · K), dodatna memorija O(h), gde je K broj listova.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn binary_tree_paths(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<String> {
    fn visit(node: &TreeNode, path: &mut Vec<i32>, paths: &mut Vec<String>) {
        path.push(node.val);
        if node.left.is_none() && node.right.is_none() {
            // Svaki broj na putu ovde postaje poseban mali tekst.
            let parts: Vec<String> = path.iter().map(i32::to_string).collect();
            paths.push(parts.join("->"));
        }
        for child in [&node.left, &node.right].into_iter().flatten() {
            visit(&child.borrow(), path, paths);
        }
        // Jedan čvor je jedan broj, pa je dovoljno skinuti poslednji.
        path.pop();
    }

    let mut paths = Vec::new();
    if let Some(root) = &root {
        visit(&root.borrow(), &mut Vec::new(), &mut paths);
    }
    paths
}
