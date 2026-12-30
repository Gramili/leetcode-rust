//! Deca kao listovi uravnoteženog stabla od pomoćnih čvorova. Pravi čvor
//! nikad nema desnu vezu, a pomoćni uvek ima obe. Vreme i dodatna memorija
//! O(n), a k dece dodaje dubinu log k umesto k.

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
        /// Stablo čiji su listovi zadata braća, istim redom.
        fn join(siblings: &[Rc<RefCell<NaryNode>>]) -> Option<Rc<RefCell<TreeNode>>> {
            let mut out = TreeNode::new(0);
            match siblings {
                [] => return None,
                [only] => {
                    let only = only.borrow();
                    // Pravi čvor: levo su deca, a desno ostaje prazno.
                    out.val = only.val;
                    out.left = join(&only.children);
                }
                _ => {
                    // Pomoćni čvor; njegova vrednost ne znači ništa.
                    let (first, second) = siblings.split_at(siblings.len() / 2);
                    out.left = join(first);
                    out.right = join(second);
                }
            }
            Some(Rc::new(RefCell::new(out)))
        }

        join(&Vec::from_iter(root))
    }

    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {
        /// Dopisuje u `out` sve prave čvorove ispod datog mesta.
        fn split(at: &Option<Rc<RefCell<TreeNode>>>, out: &mut Vec<Rc<RefCell<NaryNode>>>) {
            let Some(at) = at else { return };
            let at = at.borrow();
            if at.right.is_some() {
                // Pomoćni: obe polovine pripadaju istom roditelju.
                split(&at.left, out);
                split(&at.right, out);
            } else {
                let mut node = NaryNode::new(at.val);
                split(&at.left, &mut node.children);
                out.push(Rc::new(RefCell::new(node)));
            }
        }

        let mut top = Vec::new();
        split(&root, &mut top);
        top.pop()
    }
}
