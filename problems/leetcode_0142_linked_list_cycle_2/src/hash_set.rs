//! Skup adresa: prvi čvor koji se vidi drugi put je početak kruga.
//! Vreme O(n), dodatna memorija O(n) za skup.

use leetcode_types::CycleList;
use std::collections::HashSet;
use std::rc::Rc;

pub fn detect_cycle(head: CycleList) -> CycleList {
    // Adresa, a ne vrednost: vrednosti smeju da se ponavljaju.
    let mut seen = HashSet::new();
    let mut at = head;
    while let Some(node) = at {
        // Do početka kruga se stiže dvaput: prvo iz repa, pa iz kruga.
        // Svaki raniji čvor je viđen samo jednom.
        if !seen.insert(Rc::as_ptr(&node)) {
            return Some(node);
        }
        at = node.borrow().next.clone();
    }
    None
}
