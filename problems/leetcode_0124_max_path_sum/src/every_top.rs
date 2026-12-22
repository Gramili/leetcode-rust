//! Gruba sila: svaki čvor se redom proba kao najviša tačka puta.
//! Vreme O(n · h), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Spot = Option<Rc<RefCell<TreeNode>>>;

    /// Najveći zbir puta koji kreće iz `spot` i ide samo naniže. Prazno
    /// mesto daje nulu: to je isto kao da se ne siđe nikud.
    fn down(spot: &Spot) -> i32 {
        let Some(node) = spot else { return 0 };
        let node = node.borrow();
        // Grana sa negativnim zbirom se ne uzima, pa najgore što može je 0.
        let best = down(&node.left).max(down(&node.right)).max(0);
        node.val + best
    }

    /// Najbolji put u podstablu: proba svaki čvor kao vrh, i svaki put
    /// iznova silazi u obe strane.
    fn every(spot: &Spot, best: &mut i32) {
        let Some(node) = spot else { return };
        let node = node.borrow();
        // Oba kraka se računaju od nule, i za svaki vrh ponovo.
        let left = down(&node.left).max(0);
        let right = down(&node.right).max(0);
        *best = (*best).max(node.val + left + right);
        every(&node.left, best);
        every(&node.right, best);
    }

    // Bar jedan čvor uvek postoji, pa početna vrednost biva zamenjena.
    let mut best = i32::MIN;
    every(&root, &mut best);
    best
}
