//! Upis na dva kraja: na parnim nivoima se dodaje na kraj, na neparnim na
//! početak. Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn zigzag_level_order(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    fn visit(spot: &Tree, depth: usize, rows: &mut Vec<VecDeque<i32>>) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        if depth == rows.len() {
            rows.push(VecDeque::new());
        }
        // Čvorovi uvek stižu sleva nadesno. Ko se dodaje na početak,
        // gurne sve ranije iza sebe, pa red na kraju stoji obrnuto.
        if depth % 2 == 1 {
            rows[depth].push_front(node.val);
        } else {
            rows[depth].push_back(node.val);
        }
        visit(&node.left, depth + 1, rows);
        visit(&node.right, depth + 1, rows);
    }

    let mut rows = Vec::new();
    visit(&root, 0, &mut rows);
    // Zadatak traži Vec. Početak se pri tome premešta na mesto 0.
    rows.into_iter().map(Vec::from).collect()
}
