//! Od svakog čvora iznova: koliko daleko naniže ide niz koji tu počinje?
//! Vreme O(n · h), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Dužina najdužeg niza koji počinje baš ovde, baš tom vrednošću.
    fn run(spot: &Tree, wanted: i32) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        if node.val != wanted {
            return 0;
        }
        1 + run(&node.left, wanted + 1).max(run(&node.right, wanted + 1))
    }

    /// Najbolji početak u celom podstablu.
    fn best(spot: &Tree) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        // Kreće se i odavde, i od svakog potomka, bez obzira na to da li
        // je taj potomak već bio usred nekog niza.
        run(spot, node.val)
            .max(best(&node.left))
            .max(best(&node.right))
    }

    best(&root)
}
