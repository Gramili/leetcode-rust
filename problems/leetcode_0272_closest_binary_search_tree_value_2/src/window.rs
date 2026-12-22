//! Obilazak po redu kroz prozor od k vrednosti: nova izbaci najmanju dok je
//! bliža od nje, a kad prvi put nije, gotovo je.
//! Vreme O(n) u najgorem slučaju; memorija O(h + k).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::VecDeque;
use std::rc::Rc;

pub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {
    let k = k as usize;
    let away = |val: i32| (f64::from(val) - target).abs();
    // Poslednjih k viđenih vrednosti, od najmanje do najveće.
    let mut window = VecDeque::with_capacity(k);
    // Uravnoteženo stablo od 10⁴ čvorova ima 14 nivoa, pa ovo ne raste.
    let mut stack = Vec::with_capacity(16);
    let mut spot = root;
    loop {
        // Levo dok može: manje vrednosti idu prve.
        while let Some(node) = spot {
            spot = node.borrow().left.clone();
            stack.push(node);
        }
        // Prazan stek: obiđeno je celo stablo.
        let Some(node) = stack.pop() else { break };
        let val = node.borrow().val;
        if window.len() == k {
            // Najmanja u prozoru je jedina koju nova sme da zameni.
            if away(val) >= away(window[0]) {
                break;
            }
            window.pop_front();
        }
        window.push_back(val);
        spot = node.borrow().right.clone();
    }
    window.into()
}
