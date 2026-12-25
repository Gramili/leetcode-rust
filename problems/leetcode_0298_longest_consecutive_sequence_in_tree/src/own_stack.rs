//! Isto to bez rekurzije: niz se prati u petlji, a stek čuva skretanja.
//! Vreme O(n), dodatna memorija O(h), i to na heap-u.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    let mut best = 0;
    // Desna deca koja čekaju. Uz svako stoji vrednost kojom bi nastavilo
    // niz svog roditelja, i dužina tog niza.
    let mut stack = Vec::new();
    // Koren ne nastavlja ničiji niz: posle dužine 0 je u oba slučaja 1.
    let mut spot = root.map(|node| (node, 0, 0));
    while let Some((node, wanted, length)) = spot {
        let node = node.borrow();
        let length = if node.val == wanted { length + 1 } else { 1 };
        best = best.max(length);
        let next = node.val + 1;
        spot = match (&node.left, &node.right) {
            // Tek kad ima oba deteta, jedno mora da sačeka.
            (Some(left), Some(right)) => {
                stack.push((right.clone(), next, length));
                Some((left.clone(), next, length))
            }
            (Some(only), None) | (None, Some(only)) => {
                let only = only.clone();
                Some((only, next, length))
            }
            // List: nastavlja se od poslednjeg skretanja.
            (None, None) => stack.pop(),
        };
    }
    best
}
