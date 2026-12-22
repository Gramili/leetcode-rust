//! Za svaki čvor liste A prođe se cela lista B i traži ista adresa.
//! Vreme O(m · n), dodatna memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {
    let mut at_a = head_a;
    while let Some(a) = at_a {
        // Ista adresa, ne ista vrednost: vrednosti se ponavljaju.
        let mut at_b = head_b.clone();
        while let Some(b) = at_b {
            if Rc::ptr_eq(&a, &b) {
                return Some(a);
            }
            at_b = b.borrow().next.clone();
        }
        at_a = a.borrow().next.clone();
    }
    None
}
