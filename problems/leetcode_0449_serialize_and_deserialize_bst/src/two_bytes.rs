//! Iste vrednosti istim redom, ali svaka u tačno dva bajta. Čita se bez
//! rekurzije, sa stekom čvorova koji još mogu da dobiju desno dete.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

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
            // Vrednost je najviše 10000, a 128 * 128 = 16384. Bajt manji od
            // 128 je uvek ispravan znak, pa String ostaje ispravan.
            out.push(char::from((node.val / 128) as u8));
            out.push(char::from((node.val % 128) as u8));
            // Desno prvo na stek, da bi levo prvo izašlo.
            stack.extend(node.right.clone());
            stack.extend(node.left.clone());
        }
        out
    }

    pub fn deserialize(&self, data: String) -> Option<Rc<RefCell<TreeNode>>> {
        let pairs = data.as_bytes().chunks_exact(2);
        let mut vals = pairs.map(|p| i32::from(p[0]) * 128 + i32::from(p[1]));
        let new = |val| Rc::new(RefCell::new(TreeNode::new(val)));

        // Prazna poruka: upitnik odmah vraća prazno stablo.
        let first = vals.next()?;
        let root = new(first);
        // Čvorovi koji još mogu da dobiju desno dete. Ka vrhu su sve manji.
        let mut open = vec![(first, Rc::clone(&root))];
        for val in vals {
            let node = new(val);
            // Svi manji od nove vrednosti su završeni.
            let mut smaller = None;
            while open.last().is_some_and(|&(top, _)| top < val) {
                smaller = open.pop();
            }
            if let Some((_, parent)) = smaller {
                // Poslednji skinuti je najviši od njih, i nova ide desno.
                parent.borrow_mut().right = Some(Rc::clone(&node));
            } else if let Some((_, parent)) = open.last() {
                // Niko nije skinut: nova je manja od prethodne, pa ide levo.
                parent.borrow_mut().left = Some(Rc::clone(&node));
            }
            open.push((val, node));
        }
        Some(root)
    }
}
