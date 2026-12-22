//! Upis na izračunato mesto: širina nivoa je poznata pre prvog upisa.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn zigzag_level_order(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Čvorovi jednog nivoa, uvek sleva nadesno.
    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        let count = current.len();
        // Ceo red postoji odmah, pa sme da se puni bilo kojim redosledom.
        let mut level = vec![0; count];
        let backwards = out.len() % 2 == 1;
        for (i, node) in current.drain(..).enumerate() {
            let node = node.borrow();
            // Isti čvor, isto i, a mesto se broji od početka ili od kraja.
            let at = if backwards { count - 1 - i } else { i };
            level[at] = node.val;
            // Deca uvek ulaze levo pa desno. Smer je samo stvar upisa.
            next.extend(node.left.clone());
            next.extend(node.right.clone());
        }
        out.push(level);
        mem::swap(&mut current, &mut next);
    }
    out
}
