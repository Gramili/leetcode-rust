//! Dva znaka po čvoru: vrednost, pa broj dece. Čita se od kraja, pa su
//! deca gotova pre roditelja. Bez rekurzije i bez oznaka kraja.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {
        // I vrednost i broj dece su do 10.000, a svaki takav broj je znak.
        fn sign(number: usize) -> char {
            char::from_u32(number as u32).expect("broj do 10.000")
        }

        let mut out = String::new();
        let mut stack = Vec::from_iter(root);
        while let Some(node) = stack.pop() {
            let node = node.borrow();
            out.push(sign(node.val as usize));
            out.push(sign(node.children.len()));
            // Obrnuto na stek, da bi prvo dete prvo izašlo.
            stack.extend(node.children.iter().rev().cloned());
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {
        // Gotova podstabla koja još nemaju roditelja.
        let mut done = Vec::new();
        let mut signs = data.chars().rev().map(u32::from);
        // Otpozadi broj dece dolazi pre vrednosti.
        while let Some(count) = signs.next() {
            let val = signs.next()? as i32;
            // Poslednjih `count` su njegova deca, a prvo dete je na vrhu.
            let from = done.len() - count as usize;
            let children = done.drain(from..).rev().collect();
            done.push(Rc::new(RefCell::new(NaryNode { val, children })));
        }
        // Prvi u poruci je bio koren, pa je on ostao poslednji.
        done.pop()
    }
}
