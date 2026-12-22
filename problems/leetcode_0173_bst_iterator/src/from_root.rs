//! Svaki put od korena: sledeća je najmanja vrednost veća od poslednje.
//! Svaki next O(h), ceo obilazak O(n · h); memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub struct BSTIterator {
    root: Option<Rc<RefCell<TreeNode>>>,
    // Sledeća vrednost, nađena unapred da bi has_next bio besplatan.
    upcoming: Option<i32>,
}

impl BSTIterator {
    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {
        let mut iterator = BSTIterator {
            root,
            upcoming: None,
        };
        iterator.upcoming = iterator.smallest_above(None);
        iterator
    }

    /// Najmanja vrednost veća od last. Za None je to najmanja u stablu.
    fn smallest_above(&self, last: Option<i32>) -> Option<i32> {
        let mut best = None;
        let mut spot = self.root.clone();
        while let Some(node) = spot {
            let node = node.borrow();
            // None je manje od svakog Some, pa poseban slučaj ne treba.
            if Some(node.val) > last {
                // Kandidat. Bolji, dakle manji, može da bude samo levo.
                best = Some(node.val);
                spot = node.left.clone();
            } else {
                // Već vraćen, a sa njim i sve levo od njega.
                spot = node.right.clone();
            }
        }
        best
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.upcoming.expect("next samo kad ima još");
        self.upcoming = self.smallest_above(Some(value));
        value
    }

    pub fn has_next(&self) -> bool {
        self.upcoming.is_some()
    }
}
