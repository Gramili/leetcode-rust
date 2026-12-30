//! Brojači dece: list je čvor sa nulom, a skidanje smanji broj roditelju.
//! Vreme O(n), dodatna memorija O(n). Bez rekurzije.

use std::cell::RefCell;
use std::rc::Rc;

use leetcode_types::TreeNode;

pub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    // Svi čvorovi na jednom spisku; dalje se pominju samo rednim brojem.
    let mut order: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut parents = vec![0];
    let mut children = Vec::new();
    let mut at = 0;
    while at < order.len() {
        let link = order[at].clone();
        let node = link.borrow();
        let mut count = 0;
        for child in [&node.left, &node.right].into_iter().flatten() {
            order.push(child.clone());
            parents.push(at);
            count += 1;
        }
        children.push(count);
        at += 1;
    }

    let mut rounds = Vec::new();
    let mut round: Vec<usize> = (0..order.len()).filter(|&i| children[i] == 0).collect();
    while !round.is_empty() {
        rounds.push(round.iter().map(|&i| order[i].borrow().val).collect());
        let mut next = Vec::new();
        // Koren je na mestu 0 i nema kome da javi.
        for &i in round.iter().filter(|&&i| i != 0) {
            let parent = parents[i];
            children[parent] -= 1;
            // Otišlo je i poslednje dete, pa je u sledećem krugu on list.
            if children[parent] == 0 {
                next.push(parent);
            }
        }
        round = next;
    }
    rounds
}
