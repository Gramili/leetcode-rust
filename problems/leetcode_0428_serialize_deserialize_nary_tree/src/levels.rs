//! Nivo po nivo: koren, pa deca svakog čvora redom, a iza svake grupe
//! taraba: `1,3,2,#,5,#,#,#,`. Bez rekurzije.

use leetcode_types::NaryNode;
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

    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {
        let mut out = String::new();
        let Some(root) = root else {
            return out;
        };
        write!(out, "{},", root.borrow().val).unwrap();
        // Čvorovi koji su već zapisani, a njihova deca još nisu.
        let mut waiting = VecDeque::from([root]);
        while let Some(node) = waiting.pop_front() {
            for child in &node.borrow().children {
                write!(out, "{},", child.borrow().val).unwrap();
                waiting.push_back(Rc::clone(child));
            }
            // Kraj grupe se piše i kad je ona prazna.
            out.push_str("#,");
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {
        fn node(part: &str) -> Option<Rc<RefCell<NaryNode>>> {
            let val = part.parse().ok()?;
            Some(Rc::new(RefCell::new(NaryNode::new(val))))
        }

        let mut parts = data.split(',');
        let root = node(parts.next()?)?;
        // Čvorovi čija deca još nisu pročitana, istim redom kao u poruci.
        let mut waiting = VecDeque::from([Rc::clone(&root)]);
        while let Some(parent) = waiting.pop_front() {
            let mut parent = parent.borrow_mut();
            // Sve do tarabe su deca baš ovog čvora.
            while let Some(child) = parts.next().and_then(node) {
                waiting.push_back(Rc::clone(&child));
                parent.children.push(child);
            }
        }
        Some(root)
    }
}
