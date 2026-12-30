//! Levo je prvo dete, desno sledeći brat. Rekurzija ide samo u dubinu, a
//! kroz braću ide petlja. Vreme O(n), dodatna memorija O(h).

use leetcode_types::{NaryNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
        fn binary(node: &Rc<RefCell<NaryNode>>) -> TreeNode {
            let node = node.borrow();
            let mut out = TreeNode::new(node.val);
            // Od poslednjeg deteta: kad nastane čvor, njegov sledeći brat
            // je već gotov i stoji u `out.left`.
            for child in node.children.iter().rev() {
                let mut child = binary(child);
                child.right = out.left.take();
                out.left = Some(Rc::new(RefCell::new(child)));
            }
            out
        }

        root.map(|root| Rc::new(RefCell::new(binary(&root))))
    }

    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {
        fn nary(node: &TreeNode) -> NaryNode {
            let mut out = NaryNode::new(node.val);
            // Prvo dete je levo, a svako sledeće je desno od prethodnog.
            let mut next = node.left.clone();
            while let Some(child) = next {
                let child = child.borrow();
                out.children.push(Rc::new(RefCell::new(nary(&child))));
                next = child.right.clone();
            }
            out
        }

        root.map(|root| Rc::new(RefCell::new(nary(&root.borrow()))))
    }
}
