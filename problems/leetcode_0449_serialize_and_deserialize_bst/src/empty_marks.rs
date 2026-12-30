//! Kao za bilo koje binarno stablo: čvor, levo, desno, a prazno mesto je
//! taraba: `5,2,#,3,#,#,8,#,#,`.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::fmt::Write;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {
        fn put(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut String) {
            let Some(node) = spot else {
                // I prazno mesto se piše: po njemu se zna gde grana staje.
                out.push_str("#,");
                return;
            };
            let node = node.borrow();
            // Upis pravo u tekst; u String uvek uspeva.
            write!(out, "{},", node.val).unwrap();
            put(&node.left, out);
            put(&node.right, out);
        }

        let mut out = String::new();
        put(&root, &mut out);
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        type Tree = Option<Rc<RefCell<TreeNode>>>;

        // Vrednosti se nigde ne porede: oblik govore samo tarabe.
        fn read<'a>(parts: &mut impl Iterator<Item = &'a str>) -> Tree {
            // Taraba nije broj, pa parse vrati grešku, a upitnik None.
            let val = parts.next()?.parse().ok()?;
            let mut node = TreeNode::new(val);
            node.left = read(parts);
            node.right = read(parts);
            Some(Rc::new(RefCell::new(node)))
        }

        read(&mut data.split(','))
    }
}
