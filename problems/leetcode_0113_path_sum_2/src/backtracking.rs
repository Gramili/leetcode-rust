//! Vraćanje unazad: jedan put za sve, a kopira se samo kad je dobar.
//! Vreme O(n + h · K), dodatna memorija O(h), gde je K broj puteva.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {
    /// `path` je put do roditelja, a `rest` koliko još treba sabrati.
    fn visit(
        node: &Rc<RefCell<TreeNode>>,
        rest: i32,
        path: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        let node = node.borrow();
        let rest = rest - node.val;
        path.push(node.val);

        if rest == 0 && node.left.is_none() && node.right.is_none() {
            // Tek ovde nastaje nov niz, i dug je tačno koliko treba.
            found.push(path.clone());
        }
        // List nema dece, pa kod njega petlja ne uradi ništa.
        for child in [&node.left, &node.right].into_iter().flatten() {
            visit(child, rest, path, found);
        }
        // Posle ovoga je put isti kao pre poziva, i brat može da nastavi.
        path.pop();
    }

    let mut found = Vec::new();
    if let Some(root) = &root {
        visit(root, target_sum, &mut Vec::new(), &mut found);
    }
    found
}
