//! Nivo po nivo: ceo nivo stoji u jednom nizu, a vidi se njegov poslednji
//! čvor. Vreme O(n); memorija O(w), gde je w broj čvorova najšireg nivoa.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    let mut view = Vec::new();
    // Nulti nivo je sam koren, ili ništa ako je stablo prazno.
    let mut level: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();
    // Prazan nivo nema poslednjeg, i to je ujedno kraj.
    while let Some(last) = level.last() {
        // Čvorovi su sleva nadesno, pa poslednji zaklanja sve ostale.
        view.push(last.borrow().val);
        // Pražnjenje ostavlja zauzetu memoriju za nivo posle sledećeg.
        for node in level.drain(..) {
            let node = node.borrow();
            // Prvo levo pa desno dete: tako i sledeći nivo ostaje uređen.
            // Deca idu od svih čvorova, i od onih koji se ne vide.
            next.extend(node.left.clone());
            next.extend(node.right.clone());
        }
        std::mem::swap(&mut level, &mut next);
    }
    view
}
