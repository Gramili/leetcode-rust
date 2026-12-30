//! Podeli pa vladaj: svako podstablo postane krug, pa se krugovi spajaju.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::{Tree, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn tree_to_doubly_list(root: Tree) -> Tree {
    type Node = Rc<RefCell<TreeNode>>;

    /// Dva kruga u jedan: prvo ceo `a`, pa ceo `b`. Vraća početak.
    fn join(a: Option<Node>, b: Option<Node>) -> Option<Node> {
        let (a, b) = match (a, b) {
            (Some(a), Some(b)) => (a, b),
            (a, b) => return a.or(b),
        };
        // Poslednji čvor kruga stoji levo od prvog, pa se ne traži.
        let b_last = b.borrow().left.clone()?;
        let a_last = a.borrow_mut().left.replace(b_last.clone())?;
        b_last.borrow_mut().right = Some(a.clone());
        a_last.borrow_mut().right = Some(b.clone());
        b.borrow_mut().left = Some(a_last);
        Some(a)
    }

    /// Podstablo postaje krug, a vraća se njegov najmanji čvor.
    fn ring(spot: Option<Node>) -> Option<Node> {
        let node = spot?;
        // Obe veze čvora odmah pokažu na njega samog: krug od jednog.
        let left = node.borrow_mut().left.replace(node.clone());
        let right = node.borrow_mut().right.replace(node.clone());
        let front = join(ring(left), Some(node));
        join(front, ring(right))
    }

    ring(root)
}
