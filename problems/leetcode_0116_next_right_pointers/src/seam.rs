//! Dva gotova podstabla se spoje duž šava: desna ivica levog i leva desnog.
//! Vreme O(n), dodatna memorija O(log n), jer je stablo savršeno.

use leetcode_types::Node;
use std::cell::RefCell;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    fn sew(spot: &Option<Rc<RefCell<Node>>>) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        // Posle ova dva poziva svako podstablo je za sebe povezano.
        sew(&node.left);
        sew(&node.right);

        // Nedostaje samo po jedna veza na svakom nivou ispod čvora.
        let (mut left, mut right) = (node.left.clone(), node.right.clone());
        while let (Some(a), Some(b)) = (left, right) {
            // Levo se silazi desnom ivicom, a desno levom. U savršenom
            // stablu su obe pune, pa stižu na isti nivo i zajedno stanu.
            left = a.borrow().right.clone();
            right = b.borrow().left.clone();
            a.borrow_mut().next = Some(b);
        }
    }

    sew(&root);
    root
}
