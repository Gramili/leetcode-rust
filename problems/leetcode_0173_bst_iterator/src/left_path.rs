//! Stek sa levim putem: pamte se samo čvorovi od kojih se otišlo levo.
//! Ceo obilazak O(n), pojedinačan next u proseku O(1); memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub struct BSTIterator {
    // Čvorovi koji čekaju da se vrate. Na vrhu je najmanji, a svaki
    // ispod njega je njegov predak, dakle veći.
    stack: Vec<Rc<RefCell<TreeNode>>>,
}

impl BSTIterator {
    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {
        let mut iterator = BSTIterator { stack: Vec::new() };
        // Samo do najmanjeg. Ostatak stabla se još i ne dodiruje.
        iterator.push_left(root);
        iterator
    }

    /// Od datog mesta ide levo dokle može, i sve usput ostavlja na steku.
    fn push_left(&mut self, mut spot: Option<Rc<RefCell<TreeNode>>>) {
        while let Some(node) = spot {
            // Kopira se veza, a ne podstablo.
            spot = node.borrow().left.clone();
            self.stack.push(node);
        }
    }

    // LeetCode traži goli broj i obećava da ga ima kad god zove next.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        Iterator::next(self).expect("next se zove samo kad ima sledećeg")
    }

    pub fn has_next(&self) -> bool {
        !self.stack.is_empty()
    }
}

// Pravi Rust iterator. Zbog njega rade for, take, zip i collect.
impl Iterator for BSTIterator {
    type Item = i32;

    fn next(&mut self) -> Option<i32> {
        // Prazan stek: upitnik odmah vraća None.
        let node = self.stack.pop()?;
        let node = node.borrow();
        // Odmah posle ovog čvora dolazi najmanji iz desnog podstabla.
        // Ako ga nema, sledeći već čeka na vrhu steka.
        if node.right.is_some() {
            self.push_left(node.right.clone());
        }
        Some(node.val)
    }
}
