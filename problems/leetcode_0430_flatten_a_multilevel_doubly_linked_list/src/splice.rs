//! Podlista se odmah umetne između čvora i njegovog sledećeg.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::Multi;
use std::rc::Rc;

pub fn flatten(head: Multi) -> Multi {
    let mut current = head.clone();

    while let Some(node) = current {
        let child = node.borrow_mut().child.take();
        if let Some(child) = child {
            // Početak podliste staje odmah iza čvora.
            child.borrow_mut().prev = Some(Rc::downgrade(&node));
            let rest = node.borrow_mut().next.replace(child.clone());
            if let Some(rest) = rest {
                // Do kraja podliste, samo po njenom nivou.
                let mut last = child;
                loop {
                    let next = last.borrow().next.clone();
                    match next {
                        Some(next) => last = next,
                        None => break,
                    }
                }
                // Ostatak se nastavlja na njen kraj.
                rest.borrow_mut().prev = Some(Rc::downgrade(&last));
                last.borrow_mut().next = Some(rest);
            }
        }
        // Sledeći je sada prvi iz podliste, ako je bilo podliste.
        current = node.borrow().next.clone();
    }
    head
}
