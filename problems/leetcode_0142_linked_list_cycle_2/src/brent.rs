//! Brentov postupak: zec ide sam, a kornjača skače do njega posle 1, 2,
//! 4, 8... koraka. Kad je sretne, broj koraka od poslednjeg skoka je
//! dužina kruga λ. Zatim jedan pokazivač krene λ koraka ispred drugog, i
//! oba idu od početka liste: sretnu se na početku kruga.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn detect_cycle(head: CycleList) -> CycleList {
    let first = head.as_ref()?;

    // Prva faza: dužina kruga.
    let mut tortoise = Rc::clone(first);
    let mut hare = first.borrow().next.clone();
    let (mut window, mut length) = (1usize, 1usize);
    loop {
        // Zec je stigao do kraja: kruga nema.
        let node = hare?;
        if Rc::ptr_eq(&node, &tortoise) {
            break;
        }
        if length == window {
            tortoise = Rc::clone(&node);
            window *= 2;
            length = 0;
        }
        hare = node.borrow().next.clone();
        length += 1;
    }

    // Druga faza: ahead je length čvorova ispred behind. Kad behind uđe u
    // krug, ahead je ceo jedan krug ispred, dakle na istom čvoru.
    let mut ahead = Rc::clone(first);
    for _ in 0..length {
        let next = ahead.borrow().next.clone();
        ahead = next.expect("u krugu nema kraja");
    }
    let mut behind = Rc::clone(first);
    while !Rc::ptr_eq(&behind, &ahead) {
        let next_behind = behind.borrow().next.clone();
        let next_ahead = ahead.borrow().next.clone();
        // Oba su u repu ili u krugu, pa kraja nema.
        behind = next_behind.expect("u krugu nema kraja");
        ahead = next_ahead.expect("u krugu nema kraja");
    }
    Some(behind)
}
