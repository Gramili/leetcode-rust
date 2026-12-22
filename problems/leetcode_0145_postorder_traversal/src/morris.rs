//! Morisov obilazak sa privremenim korenom: kad se nit briše, desna ivica
//! levog podstabla se zapiše odozdo naviše. Vreme O(n), memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn postorder_traversal(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut out = Vec::new();
    // Privremeni koren kome je celo stablo levo podstablo. Bez njega bi
    // ostala nezapisana desna ivica pravog korena.
    let dummy = Rc::new(RefCell::new(TreeNode::new(0)));
    dummy.borrow_mut().left = root;
    let mut current = Some(dummy.clone());

    while let Some(node) = current {
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            // Levo nema ničega, pa se samo ide desno: pravim detetom ili
            // niti nazad do pretka.
            current = node.borrow().right.clone();
            continue;
        };

        // Prethodnik: najdesniji čvor levog podstabla.
        let mut last = left.clone();
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno; ptr_eq poredi adrese, ne vrednosti.
                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,
                // Drugi dolazak: levo podstablo je obiđeno. Nit se briše,
                // pa ivica od levog deteta do prethodnika ide u rezultat.
                Some(_) => {
                    last.borrow_mut().right = None;
                    let start = out.len();
                    let mut step = Some(left);
                    while let Some(edge) = step {
                        out.push(edge.borrow().val);
                        step = edge.borrow().right.clone();
                    }
                    // Ivica je pročitana odozgo, a treba odozdo: donji
                    // čvorovi su deca gornjih.
                    out[start..].reverse();
                    current = node.borrow().right.clone();
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    current = Some(left);
                    break;
                }
            }
        }
    }
    // Kad nestane privremeni koren, nestaje i vlasnik koji je on držao.
    out
}
