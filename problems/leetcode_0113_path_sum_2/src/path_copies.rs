//! Kopija puta: svaki poziv pravi sopstveni niz, duži za jedan.
//! Vreme O(n · h), dodatna memorija O(h²), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {
    /// `above` je put do roditelja, a `rest` koliko još treba sabrati.
    fn visit(node: &Rc<RefCell<TreeNode>>, above: &[i32], rest: i32, found: &mut Vec<Vec<i32>>) {
        let node = node.borrow();
        let rest = rest - node.val;
        // Nov niz za svaki čvor, i za one ispod kojih ničega nema.
        let path = [above, &[node.val]].concat();
        if node.left.is_none() && node.right.is_none() {
            if rest == 0 {
                // Niz je već samo naš, pa ide u rezultat bez kopiranja.
                found.push(path);
            }
            return;
        }
        for child in [&node.left, &node.right].into_iter().flatten() {
            visit(child, &path, rest, found);
        }
    }

    let mut found = Vec::new();
    if let Some(root) = &root {
        visit(root, &[], target_sum, &mut found);
    }
    found
}
