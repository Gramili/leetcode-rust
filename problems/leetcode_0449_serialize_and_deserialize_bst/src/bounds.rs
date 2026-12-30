//! Samo vrednosti, redom čvor, levo, desno: `5,2,3,8,`. Gde koja ide,
//! kaže granica: levo od čvora staje samo ono što je manje od njega.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::fmt::Write;
use std::iter::Peekable;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {
        fn put(spot: &Option<Rc<RefCell<TreeNode>>>, out: &mut String) {
            // Prazno mesto ne ostavlja nikakav trag u poruci.
            if let Some(node) = spot {
                let node = node.borrow();
                write!(out, "{},", node.val).unwrap();
                put(&node.left, out);
                put(&node.right, out);
            }
        }

        let mut out = String::new();
        put(&root, &mut out);
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        type Tree = Option<Rc<RefCell<TreeNode>>>;

        /// Čita podstablo u kom je sve manje od `upper`.
        fn read<I>(vals: &mut Peekable<I>, upper: i32) -> Tree
        where
            I: Iterator<Item = i32>,
        {
            // Prevelika vrednost se ne uzima, nego ostaje za nekog višeg.
            let val = vals.next_if(|&next| next < upper)?;
            let mut node = TreeNode::new(val);
            // Levo je sve manje od čvora, a desno važi ista granica kao za
            // njega. Donja granica ne treba: manje je već otišlo levo.
            node.left = read(vals, val);
            node.right = read(vals, upper);
            Some(Rc::new(RefCell::new(node)))
        }

        // Iza poslednjeg zareza je prazan deo; on nije broj, i tu je kraj.
        let vals = data.split(',').map_while(|part| part.parse().ok());
        read(&mut vals.peekable(), i32::MAX)
    }
}
