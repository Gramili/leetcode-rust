//! Rep liste A se privremeno veže na početak liste B. Ako se liste seku,
//! nastaje krug koji počinje baš u preseku, i nalazi ga Flojdov postupak
//! iz zadatka 142. Veza se na kraju skida. Vreme O(m + n), memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {
    // Jedan korak: čvor iza ovoga, ili None na kraju liste.
    fn step(at: &CycleList) -> CycleList {
        at.as_ref().and_then(|node| node.borrow().next.clone())
    }
    // Isti čvor po adresi; dva prazna nisu susret.
    fn same(a: &CycleList, b: &CycleList) -> bool {
        matches!((a, b), (Some(a), Some(b)) if Rc::ptr_eq(a, b))
    }
    // Početak kruga ili None, kao u zadatku 142.
    fn cycle_start(head: &CycleList) -> CycleList {
        // Brzi pravi dva koraka, spori jedan, dok se ne sretnu.
        let (mut slow, mut fast) = (head.clone(), head.clone());
        loop {
            fast = step(&step(&fast));
            fast.as_ref()?;
            slow = step(&slow);
            if same(&slow, &fast) {
                break;
            }
        }
        // Od glave i od susreta isti broj koraka do početka kruga.
        let (mut from_head, mut from_meet) = (head.clone(), slow);
        while !same(&from_head, &from_meet) {
            from_head = step(&from_head);
            from_meet = step(&from_meet);
        }
        from_meet
    }

    let first = head_a.clone()?;
    head_b.as_ref()?;
    // Poslednji čvor liste A.
    let mut tail = first;
    loop {
        let next = tail.borrow().next.clone();
        match next {
            Some(next) => tail = next,
            None => break,
        }
    }
    // Privremena veza: iz repa A na početak B.
    tail.borrow_mut().next = head_b;
    let found = cycle_start(&head_a);
    // Lista mora da ostane kakva je bila; bez ovoga bi i krug ostao zauvek.
    tail.borrow_mut().next = None;
    found
}
