//! Isti oblik, red umesto rekurzije: iz reda izlazi čvor zajedno sa svojom
//! kopijom, pa se kopiji upišu veze. Vreme O(n), dodatna memorija O(n).

use leetcode_types::{NaryNode, TreeNode};
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
        let root = root?;
        let copy = Rc::new(RefCell::new(TreeNode::new(root.borrow().val)));
        // Parovi (čvor, kopija): kopija postoji, a njena leva veza još ne.
        let mut waiting = VecDeque::from([(root, Rc::clone(&copy))]);
        while let Some((node, twin)) = waiting.pop_front() {
            let mut next = None;
            // Lanac braće se veže od poslednjeg ka prvom.
            for child in node.borrow().children.iter().rev() {
                let mut made = TreeNode::new(child.borrow().val);
                made.right = next;
                let made = Rc::new(RefCell::new(made));
                waiting.push_back((Rc::clone(child), Rc::clone(&made)));
                next = Some(made);
            }
            twin.borrow_mut().left = next;
        }
        Some(copy)
    }

    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {
        let root = root?;
        let copy = Rc::new(RefCell::new(NaryNode::new(root.borrow().val)));
        let mut waiting = VecDeque::from([(root, Rc::clone(&copy))]);
        while let Some((node, twin)) = waiting.pop_front() {
            let mut children = Vec::new();
            let mut next = node.borrow().left.clone();
            while let Some(child) = next {
                let made = Rc::new(RefCell::new(NaryNode::new(child.borrow().val)));
                children.push(Rc::clone(&made));
                next = child.borrow().right.clone();
                waiting.push_back((child, made));
            }
            twin.borrow_mut().children = children;
        }
        Some(copy)
    }
}
