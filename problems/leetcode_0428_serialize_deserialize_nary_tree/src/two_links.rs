//! Jedan znak po čvoru: vrednost, i dva bita koja kažu ima li dece i ima
//! li sledećeg brata. To su dve veze binarnog oblika istog stabla.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::rc::Rc;

const HAS_CHILD: u32 = 2;
const HAS_NEXT: u32 = 1;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String {
        let mut out = String::new();
        // Uz čvor stoji bit za brata; koren nema brata.
        let mut stack = Vec::from_iter(root.map(|root| (root, 0)));
        while let Some((node, next)) = stack.pop() {
            let node = node.borrow();
            let child = u32::from(!node.children.is_empty()) * HAS_CHILD;
            // Najviše 10.000 * 4 + 3 = 40.003, i svaki takav broj je znak.
            let code = node.val as u32 * 4 + child + next;
            out.push(char::from_u32(code).expect("vrednost do 10.000"));
            // Obrnuto na stek; samo poslednje dete nema sledećeg brata.
            let mut next = 0;
            for child in node.children.iter().rev() {
                stack.push((Rc::clone(child), next));
                next = HAS_NEXT;
            }
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<NaryNode>>> {
        let mut root = None;
        // Čvorovi kojima deca tek stižu; poslednji je najdublji.
        let mut open: Vec<Rc<RefCell<NaryNode>>> = Vec::new();
        for code in data.chars().map(u32::from) {
            let node = Rc::new(RefCell::new(NaryNode::new((code / 4) as i32)));
            match open.last() {
                Some(up) => up.borrow_mut().children.push(Rc::clone(&node)),
                None => root = Some(Rc::clone(&node)),
            }
            if code & HAS_NEXT == 0 {
                // Poslednje dete: roditelj je dobio sve što mu pripada.
                open.pop();
            }
            if code & HAS_CHILD != 0 {
                open.push(node);
            }
        }
        root
    }
}
