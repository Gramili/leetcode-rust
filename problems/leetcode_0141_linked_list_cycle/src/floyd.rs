//! Flojdov postupak, spori i brzi pokazivač: brzi pravi dva koraka dok
//! spori pravi jedan. U krugu ga sustigne, a bez kruga izađe iz liste.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn has_cycle(head: CycleList) -> bool {
    // Jedan korak: čvor iza ovoga, ili None na kraju liste.
    fn step(at: &CycleList) -> CycleList {
        at.as_ref().and_then(|node| node.borrow().next.clone())
    }

    let (mut slow, mut fast) = (head.clone(), head);
    loop {
        // Brzi ide prvi; ako on stigne do kraja, kruga nema.
        fast = step(&step(&fast));
        slow = step(&slow);
        match (&slow, &fast) {
            (Some(s), Some(f)) if Rc::ptr_eq(s, f) => return true,
            (_, None) => return false,
            _ => {}
        }
    }
}
