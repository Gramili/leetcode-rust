//! Sve unapred: konstruktor prepiše celo stablo u niz, a next samo čita.
//! Ukupno O(n), ali i pre prve vrednosti O(n); memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub struct BSTIterator {
    // Sve vrednosti, već uređene.
    values: Vec<i32>,
    // Mesto prve koja još nije vraćena.
    next: usize,
}

impl BSTIterator {
    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {
        // Levo, čvor, desno: u stablu pretrage je to rastući redosled.
        fn visit(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<i32>) {
            if let Some(node) = spot {
                let node = node.borrow();
                visit(&node.left, out);
                out.push(node.val);
                visit(&node.right, out);
            }
        }
        // Ovde se uradi sav posao, i onaj koji možda nikome ne zatreba.
        let mut values = Vec::new();
        visit(&root, &mut values);
        BSTIterator { values, next: 0 }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        // Stablo se više ne gleda.
        let value = self.values[self.next];
        self.next += 1;
        value
    }

    pub fn has_next(&self) -> bool {
        self.next < self.values.len()
    }
}
