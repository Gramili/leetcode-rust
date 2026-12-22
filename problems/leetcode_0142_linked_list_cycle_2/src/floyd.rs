//! Flojdov postupak u dve faze. Prvo se spori i brzi pokazivač sretnu u
//! krugu. Zatim jedan krene iz početka liste, drugi sa mesta susreta,
//! oba po jedan korak: sretnu se tačno na početku kruga.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn detect_cycle(head: CycleList) -> CycleList {
    // Jedan korak: čvor iza ovoga, ili None na kraju liste.
    fn step(at: &CycleList) -> CycleList {
        at.as_ref().and_then(|node| node.borrow().next.clone())
    }
    // Isti čvor po adresi; dva prazna nisu susret.
    fn same(a: &CycleList, b: &CycleList) -> bool {
        matches!((a, b), (Some(a), Some(b)) if Rc::ptr_eq(a, b))
    }

    // Prva faza: brzi pravi dva koraka, spori jedan.
    let (mut slow, mut fast) = (head.clone(), head.clone());
    loop {
        fast = step(&step(&fast));
        // Brzi je izašao iz liste: kraj postoji, pa kruga nema.
        fast.as_ref()?;
        slow = step(&slow);
        if same(&slow, &fast) {
            break;
        }
    }

    // Druga faza: rep je dug a, susret je b koraka iza početka kruga
    // dužine c. Važi a + b = k·c, pa a koraka od susreta vodi na
    // početak kruga, isto kao a koraka od glave.
    let (mut from_head, mut from_meet) = (head, slow);
    while !same(&from_head, &from_meet) {
        from_head = step(&from_head);
        from_meet = step(&from_meet);
    }
    from_meet
}
