//! Jedan znak po čvoru: vrednost, i dva bita koja kažu ima li dece.
//! Čita se od kraja, pa su deca gotova pre roditelja. Bez rekurzije.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

// Vrednosti su od -1000, a broj znaka ne može da bude negativan.
const SHIFT: i32 = 1000;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<TreeNode>>>) -> String {
        let mut out = String::new();
        let mut stack = Vec::from_iter(root);
        while let Some(node) = stack.pop() {
            let node = node.borrow();
            let has_left = u32::from(node.left.is_some());
            let has_right = u32::from(node.right.is_some());
            // Najviše 2000 * 4 + 3 = 8003, i svaki takav broj je znak.
            let val = (node.val + SHIFT) as u32;
            let code = val * 4 + has_left * 2 + has_right;
            out.push(char::from_u32(code).expect("vrednost do 1000"));
            // Desno prvo na stek, da bi levo prvo izašlo.
            stack.extend(node.right.clone());
            stack.extend(node.left.clone());
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        // Gotova podstabla koja još nemaju roditelja.
        let mut done = Vec::new();
        for c in data.chars().rev() {
            let code = u32::from(c);
            let mut node = TreeNode::new((code / 4) as i32 - SHIFT);
            // Od kraja je desno pročitano pre levog, pa je levo na vrhu.
            if code & 2 != 0 {
                node.left = done.pop();
            }
            if code & 1 != 0 {
                node.right = done.pop();
            }
            done.push(Rc::new(RefCell::new(node)));
        }
        // Prva u poruci je bila vrednost korena, pa je on ostao poslednji.
        done.pop()
    }
}
