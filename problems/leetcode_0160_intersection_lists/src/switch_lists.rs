//! Dva pokazivača: kad jedan stigne do kraja svoje liste, nastavi od
//! početka druge. Oba tako pređu A + B čvorova i stignu na presek u
//! istom koraku, ili oba na kraj. Vreme O(m + n), memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {
    // Isti čvor po adresi, ili oba prazna: tada je odgovor None.
    fn same(a: &CycleList, b: &CycleList) -> bool {
        match (a, b) {
            (Some(a), Some(b)) => Rc::ptr_eq(a, b),
            (None, None) => true,
            _ => false,
        }
    }
    // Korak napred, a sa kraja svoje liste na početak druge.
    fn advance(at: &CycleList, other: &CycleList) -> CycleList {
        match at {
            Some(node) => node.borrow().next.clone(),
            None => other.clone(),
        }
    }

    let (mut a, mut b) = (head_a.clone(), head_b.clone());
    while !same(&a, &b) {
        a = advance(&a, &head_b);
        b = advance(&b, &head_a);
    }
    a
}
