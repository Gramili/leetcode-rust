//! Od dece ka roditelju: svako dete vrati najbolji put naniže, a usput se
//! proverava i put koji se savija baš u tom čvoru.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Vraća najveći zbir puta koji kreće iz čvora i ide samo naniže.
    /// Usput upisuje u `best` najbolji put koji ima vrh u ovom čvoru.
    fn gain(spot: &Option<Rc<RefCell<TreeNode>>>, best: &mut i32) -> i32 {
        let Some(node) = spot else { return 0 };
        let node = node.borrow();
        // Negativan doprinos se odbacuje: tada se u tu stranu ne silazi.
        let left = gain(&node.left, best).max(0);
        let right = gain(&node.right, best).max(0);
        // Put koji se ovde savija koristi obe strane, ali ne sme naviše.
        *best = (*best).max(node.val + left + right);
        // Roditelju se nudi samo jedna strana: put ne sme da se račva.
        node.val + left.max(right)
    }

    let mut best = i32::MIN;
    gain(&root, &mut best);
    best
}
