//! Visina čvora od dna: ona je ujedno i redni broj kruga u kom otpada.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use std::cell::RefCell;
use std::rc::Rc;

use leetcode_types::TreeNode;

pub fn find_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    /// Vrati visinu podstabla, a usput svaki čvor upiše u njegov krug.
    fn height(spot: &Option<Rc<RefCell<TreeNode>>>, rounds: &mut Vec<Vec<i32>>) -> usize {
        let Some(link) = spot else { return 0 };
        let node = link.borrow();
        let left = height(&node.left, rounds);
        let right = height(&node.right, rounds);
        // Čvor otpada tek posle višeg od dva podstabla.
        let round = left.max(right);
        // Krug otvara prvi čvor koji u njega stigne; preskoka nema, jer
        // je dete iz prethodnog kruga već upisano.
        if rounds.len() == round {
            rounds.push(Vec::new());
        }
        rounds[round].push(node.val);
        round + 1
    }

    let mut rounds = Vec::new();
    height(&root, &mut rounds);
    rounds
}
