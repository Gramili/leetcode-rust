//! Naknadno obrtanje: svaki nivo se skupi sleva nadesno, pa se neparni obrnu.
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
    // Nivo koji se čita i nivo koji se skuplja, oba uvek sleva nadesno.
    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        // Broj gotovih nivoa je dubina ovog: neparni idu zdesna nalevo.
        let backwards = out.len() % 2 == 1;
        let mut level = Vec::with_capacity(current.len());
        for node in current.drain(..) {
            let node = node.borrow();
            // Dok se skuplja, smer se uopšte ne gleda.
            level.push(node.val);
            next.extend(node.left.clone());
            next.extend(node.right.clone());
        }
        if backwards {
            // Obrću se samo prepisani brojevi. Čvorovi u next ostaju
            // uređeni sleva nadesno, kako i treba sledećem krugu.
            level.reverse();
        }
        out.push(level);
        mem::swap(&mut current, &mut next);
    }
    out
}
