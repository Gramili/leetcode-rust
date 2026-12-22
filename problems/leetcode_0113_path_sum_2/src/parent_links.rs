//! Veze ka roditelju: put se sastavi tek kad se zna da je dobar.
//! Vreme O(n + h · K), dodatna memorija O(n), gde je K broj puteva.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> Vec<Vec<i32>> {
    // Posećeni čvorovi: vrednost, i mesto roditelja u ovom istom nizu.
    let mut visited: Vec<(i32, usize)> = Vec::new();
    // Čvor koji čeka, mesto njegovog roditelja i koliko još treba sabrati.
    let mut stack = Vec::new();
    // Koren nema roditelja. Broj koji ne postoji u nizu kasnije prekida
    // penjanje.
    stack.extend(root.map(|root| (root, usize::MAX, target_sum)));
    let mut found = Vec::new();

    while let Some((node, parent, rest)) = stack.pop() {
        let node = node.borrow();
        let rest = rest - node.val;
        let here = visited.len();
        visited.push((node.val, parent));

        if rest == 0 && node.left.is_none() && node.right.is_none() {
            let mut path = Vec::new();
            let mut at = here;
            // Od lista naviše, dok get ne kaže da takvog mesta nema.
            while let Some(&(val, parent)) = visited.get(at) {
                path.push(val);
                at = parent;
            }
            // Skupljeno je od lista ka korenu, a traži se obrnuto.
            path.reverse();
            found.push(path);
        }
        // Levo dete ide poslednje, da bi bilo na vrhu.
        for child in [&node.right, &node.left].into_iter().flatten() {
            stack.push((child.clone(), here, rest));
        }
    }
    found
}
