//! Bez heša: čvorovi u niz, adrese uređene, a random se nalazi binarnom
//! pretragom po adresi. Indeks originala je indeks njegove kopije.
//! Vreme O(n log n), dodatna memorija O(n) za tri niza.

use leetcode_types::{RandomList, RandomNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn copy_random_list(head: RandomList) -> RandomList {
    // Originali redom; i-ti original ima i-tu kopiju.
    let mut originals = Vec::new();
    let mut at = head;
    while let Some(node) = at {
        at = node.borrow().next.clone();
        originals.push(node);
    }
    // Parovi (adresa, mesto u listi), uređeni po adresi.
    let mut places: Vec<(usize, usize)> = originals
        .iter()
        .enumerate()
        .map(|(i, node)| (Rc::as_ptr(node) as usize, i))
        .collect();
    places.sort_unstable();

    let copies: Vec<_> = originals
        .iter()
        .map(|node| RandomNode::new(node.borrow().val))
        .map(|copy| Rc::new(RefCell::new(copy)))
        .collect();
    for (i, node) in originals.iter().enumerate() {
        let mut copy = copies[i].borrow_mut();
        copy.next = copies.get(i + 1).cloned();
        if let Some(target) = &node.borrow().random {
            // Adresa cilja je sigurno u nizu: random vodi u istu listu.
            let address = target.as_ptr() as usize;
            let spot = places.partition_point(|&(a, _)| a < address);
            copy.random = Some(Rc::downgrade(&copies[places[spot].1]));
        }
    }
    copies.into_iter().next()
}
