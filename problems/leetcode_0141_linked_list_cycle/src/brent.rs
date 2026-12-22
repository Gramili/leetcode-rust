//! Brentov postupak: zec ide sam, a kornjača čeka na mestu i skoči do
//! njega posle 1, 2, 4, 8... koraka. Kad je krug dužine λ, zec je sretne
//! čim prozor postane bar λ. Svaki čvor se čita samo jednom po koraku.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn has_cycle(head: CycleList) -> bool {
    let Some(first) = head else {
        return false;
    };
    let mut tortoise = Rc::clone(&first);
    let mut hare = first.borrow().next.clone();
    // Koliko koraka sme zec da napravi pre nego što kornjača skoči.
    let mut window = 1u32;
    let mut walked = 1u32;
    while let Some(node) = hare {
        if Rc::ptr_eq(&node, &tortoise) {
            return true; // zec se vratio tamo gde kornjača čeka
        }
        if walked == window {
            // Prozor je istrošen: kornjača dolazi do zeca, prozor se
            // udvostručuje, i brojanje kreće iz početka.
            tortoise = Rc::clone(&node);
            window *= 2;
            walked = 0;
        }
        hare = node.borrow().next.clone();
        walked += 1;
    }
    false
}
