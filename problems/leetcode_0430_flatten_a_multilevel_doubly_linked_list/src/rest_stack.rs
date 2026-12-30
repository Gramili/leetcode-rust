//! Stek ostataka: podlista ide odmah, a ono iza čvora čeka na steku.
//! Vreme O(n), dodatna memorija O(d), gde je d broj nivoa.

use leetcode_types::Multi;
use std::rc::Rc;

pub fn flatten(head: Multi) -> Multi {
    let mut stack: Vec<_> = head.iter().cloned().collect();
    // Kraj dosad napravljene liste.
    let mut last: Multi = None;

    while let Some(node) = stack.pop() {
        {
            // Podlista ide na stek posle ostatka, pa je iznad njega.
            let mut open = node.borrow_mut();
            stack.extend(open.next.take());
            stack.extend(open.child.take());
        }
        // Čvor postaje novi kraj i veže se za dotadašnji, u oba smera.
        if let Some(before) = last.replace(node.clone()) {
            node.borrow_mut().prev = Some(Rc::downgrade(&before));
            before.borrow_mut().next = Some(node);
        }
    }
    head
}
