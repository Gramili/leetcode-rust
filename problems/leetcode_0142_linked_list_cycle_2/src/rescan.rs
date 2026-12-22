//! Provera unazad, bez pamćenja: za svaki čvor se od početka pretraže svi
//! raniji, da li njegov next vodi na neki od njih. Samo poslednji čvor
//! liste sa krugom pokazuje unazad, i to baš na početak kruga.
//! Vreme O(n²), dodatna memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn detect_cycle(head: CycleList) -> CycleList {
    let mut at = head.clone();
    // Koliko čvorova je ispred trenutnog.
    let mut before = 0usize;
    while let Some(node) = at {
        let next = node.borrow().next.clone();
        // Kraj liste: kruga nema.
        let target = next.as_ref()?;
        // Da li target stoji među čvorovima od početka do ovog?
        let mut probe = head.clone();
        for _ in 0..=before {
            let Some(earlier) = probe else { break };
            if Rc::ptr_eq(&earlier, target) {
                return next; // veza unazad: ovde krug počinje
            }
            probe = earlier.borrow().next.clone();
        }
        at = next;
        before += 1;
    }
    None
}
