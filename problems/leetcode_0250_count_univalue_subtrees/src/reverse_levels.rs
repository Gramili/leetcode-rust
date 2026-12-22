//! Spisak po nivoima, pa unazad: dete javlja roditelju samo lošu vest.
//! Vreme O(n), dodatna memorija O(n), bez rekurzije.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_unival_subtrees(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Čvor i mesto njegovog roditelja na spisku. Koren upisuje sebe.
    let mut order: Vec<(Rc<RefCell<TreeNode>>, usize)> = Vec::new();
    if let Some(root) = root {
        order.push((root, 0));
    }
    let mut at = 0;
    while at < order.len() {
        // Spisak raste dok se čita, pa se čvor uzima kao posebna veza.
        let node = order[at].0.clone();
        let node = node.borrow();
        for child in [&node.left, &node.right].into_iter().flatten() {
            order.push((child.clone(), at));
        }
        at += 1;
    }

    // Dok se ne dokaže suprotno, svako podstablo je jednobojno.
    let mut uniform = vec![true; order.len()];
    let mut count = 0;
    // Dete je uvek iza roditelja, pa u čitanju od kraja dolazi pre njega.
    for (at, (node, parent)) in order.iter().enumerate().rev() {
        if uniform[at] {
            count += 1;
        }
        // Roditelja kvari dete koje nije u redu, i dete druge vrednosti.
        let same = node.borrow().val == order[*parent].0.borrow().val;
        if !uniform[at] || !same {
            uniform[*parent] = false;
        }
    }
    count
}
