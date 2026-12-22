//! Skup adresa već viđenih čvorova: čvor koji se vidi drugi put znači krug.
//! Vreme O(n), dodatna memorija O(n) za skup.

use leetcode_types::CycleList;
use std::collections::HashSet;
use std::rc::Rc;

pub fn has_cycle(head: CycleList) -> bool {
    // Ključ je adresa čvora: vrednosti smeju da se ponavljaju, pa dva
    // čvora sa istim brojem nisu isti čvor.
    let mut seen = HashSet::new();
    let mut at = head;
    while let Some(node) = at {
        // insert vraća false kad je adresa već bila u skupu.
        if !seen.insert(Rc::as_ptr(&node)) {
            return true;
        }
        at = node.borrow().next.clone();
    }
    // Stigli smo do kraja, a kraj postoji samo u listi bez kruga.
    false
}
