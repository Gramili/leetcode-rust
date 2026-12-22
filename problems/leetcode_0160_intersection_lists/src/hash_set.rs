//! Adrese svih čvorova liste A idu u skup. Prvi čvor liste B čija je
//! adresa u skupu je presek. Vreme O(m + n), dodatna memorija O(m).

use leetcode_types::CycleList;
use std::collections::HashSet;
use std::rc::Rc;

pub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {
    // Adresa bez dizanja brojača vlasnika: skup ne drži čvorove.
    let mut seen = HashSet::new();
    let mut at = head_a;
    while let Some(node) = at {
        seen.insert(Rc::as_ptr(&node));
        at = node.borrow().next.clone();
    }
    // Prvi zajednički čvor; svi iza njega su takođe zajednički.
    let mut at = head_b;
    while let Some(node) = at {
        if seen.contains(&Rc::as_ptr(&node)) {
            return Some(node);
        }
        at = node.borrow().next.clone();
    }
    None
}
