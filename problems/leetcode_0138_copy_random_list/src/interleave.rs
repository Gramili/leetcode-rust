//! Preplitanje kopija: kopija staje odmah iza svog originala, pa je
//! „kopija od X“ uvek X.next. Na kraju se dve liste razdvoje.
//! Vreme O(n), dodatna memorija O(1) (osim same kopije).

use leetcode_types::{RandomList, RandomNode};
use std::cell::RefCell;
use std::rc::{Rc, Weak};

pub fn copy_random_list(head: RandomList) -> RandomList {
    // 1. Umetni kopiju iza svakog čvora: A → A' → B → B' → ...
    let mut at = head.clone();
    while let Some(node) = at {
        let mut original = node.borrow_mut();
        let after = original.next.take();
        let copy = Rc::new(RefCell::new(RandomNode::new(original.val)));
        copy.borrow_mut().next = after.clone();
        original.next = Some(copy);
        at = after;
    }

    // 2. Random kopije je kopija random-a originala: njegov next.
    let mut at = head.clone();
    while let Some(node) = at {
        let original = node.borrow();
        // Pozajmica, ne nova veza: kopija se samo gleda.
        let copy = original.next.as_ref().unwrap();
        let target = original.random.as_ref().and_then(Weak::upgrade);
        if let Some(target) = target {
            let partner = target.borrow().next.as_ref().map(Rc::downgrade);
            copy.borrow_mut().random = partner;
        }
        at = copy.borrow().next.clone();
    }

    // 3. Razdvoji: svaki original preskoči svoju kopiju, i svaka kopija
    // preskoči sledeći original. Polazna lista je opet kakva je bila.
    let first = head.as_ref().and_then(|node| node.borrow().next.clone());
    let mut at = head;
    while let Some(node) = at {
        let mut original = node.borrow_mut();
        let copy = original.next.take().unwrap();
        let mut copy = copy.borrow_mut();
        let after = copy.next.take();
        if let Some(next) = &after {
            copy.next = next.borrow().next.clone();
        }
        original.next = after.clone();
        at = after;
    }
    first
}
