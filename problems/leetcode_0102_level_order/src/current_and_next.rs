//! Dva niza: u jednom je nivo koji se čita, a u drugom se skuplja sledeći.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo. Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Prazan koren daje prazan nivo, pa se petlja ni ne pokrene.
    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        // Širina nivoa je poznata, pa se mesto zauzima jednom i tačno.
        let mut level = Vec::with_capacity(current.len());
        // drain iznosi čvorove, a praznom nizu ostavlja zauzetu memoriju.
        for node in current.drain(..) {
            let node = node.borrow();
            level.push(node.val);
            // Deca idu u drugi niz, pa se dva nivoa nikad ne pomešaju.
            // clone pravi novu vezu ka detetu, a ne novo dete.
            next.extend(node.left.clone());
            next.extend(node.right.clone());
        }
        out.push(level);
        // Sledeći nivo postaje tekući, a ispražnjeni niz se puni iznova.
        mem::swap(&mut current, &mut next);
    }
    out
}
