//! Nivo po nivo, sa redom: `1,2,3,#,#,#,#,`. Bez rekurzije.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::fmt::Write;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {
        let mut out = String::new();
        // U redu su mesta, dakle i prazna.
        let mut waiting = VecDeque::from([root]);
        while let Some(spot) = waiting.pop_front() {
            if let Some(node) = spot {
                let node = node.borrow();
                // Upis pravo u tekst; u String uvek uspeva.
                write!(out, "{},", node.val).unwrap();
                waiting.push_back(node.left.clone());
                waiting.push_back(node.right.clone());
            } else {
                out.push_str("#,");
            }
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        fn node(part: &str) -> Option<Rc<RefCell<TreeNode>>> {
            let val = part.parse().ok()?;
            Some(Rc::new(RefCell::new(TreeNode::new(val))))
        }

        let mut parts = data.split(',');
        let root = node(parts.next()?)?;
        // Čvorovi čija deca još nisu pročitana, istim redom kao u poruci.
        let mut waiting = VecDeque::from([root.clone()]);
        while let Some(parent) = waiting.pop_front() {
            // Sledeća dva dela su uvek njegova: prvo levo, pa desno.
            let left = node(parts.next()?);
            let right = node(parts.next()?);
            waiting.extend(left.clone());
            waiting.extend(right.clone());
            let mut parent = parent.borrow_mut();
            parent.left = left;
            parent.right = right;
        }
        Some(root)
    }
}
