//! Dva niza: u jednom je nivo koji se čita, a u drugom se skuplja sledeći.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Prazan koren daje prazan nivo, pa se petlja ni ne pokrene.
    let mut current: Vec<Rc<RefCell<NaryNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        // Širina nivoa je poznata, pa se mesto zauzima jednom i tačno.
        let mut level = Vec::with_capacity(current.len());
        // drain iznosi čvorove, a praznom nizu ostavlja zauzetu memoriju.
        for node in current.drain(..) {
            let node = node.borrow();
            level.push(node.val);
            // Cela grupa dece odjednom, u drugi niz. Kopiraju se veze, a
            // ne čvorovi.
            next.extend_from_slice(&node.children);
        }
        out.push(level);
        // Sledeći nivo postaje tekući, a ispražnjeni niz se puni iznova.
        mem::swap(&mut current, &mut next);
    }
    out
}
