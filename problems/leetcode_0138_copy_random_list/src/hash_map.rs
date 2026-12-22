//! Mapa starih na nove, u dva prolaza: prvo kopije i veze `next`, zatim
//! `random`, preveden kroz mapu adresa.
//! Vreme O(n), dodatna memorija O(n) za mapu.

use leetcode_types::{RandomList, RandomNode};
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

pub fn copy_random_list(head: RandomList) -> RandomList {
    // Ključ je adresa originala: vrednosti smeju da se ponavljaju, pa
    // samo adresa kaže koji je to čvor.
    let mut copies = HashMap::new();
    let mut first = None;
    let mut last: Option<Rc<RefCell<RandomNode>>> = None;
    // Prvi prolaz: kopija svakog čvora, ulančana kao original.
    let mut at = head.clone();
    while let Some(node) = at {
        let val = node.borrow().val;
        let copy = Rc::new(RefCell::new(RandomNode::new(val)));
        copies.insert(Rc::as_ptr(&node), Rc::clone(&copy));
        match &last {
            Some(tail) => tail.borrow_mut().next = Some(Rc::clone(&copy)),
            None => first = Some(Rc::clone(&copy)),
        }
        last = Some(copy);
        at = node.borrow().next.clone();
    }

    // Drugi prolaz: sve kopije postoje, pa random samo traži svoj par.
    // Original i kopija se prolaze uporedo.
    let (mut at, mut twin) = (head, first.clone());
    while let (Some(node), Some(copy)) = (at, twin) {
        let node = node.borrow();
        if let Some(target) = &node.random {
            // Weak::as_ptr daje adresu bez dizanja brojača.
            let partner = &copies[&target.as_ptr()];
            copy.borrow_mut().random = Some(Rc::downgrade(partner));
        }
        at = node.next.clone();
        twin = copy.borrow().next.clone();
    }
    first
}
