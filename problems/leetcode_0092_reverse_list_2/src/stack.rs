//! Stek: skini deo na heap, pa ga vraćaj sa vrha.
//! Vreme O(n), dodatna memorija O(n) za čvorove iz dela.

use leetcode_types::ListNode;

pub fn reverse_between(
    mut head: Option<Box<ListNode>>,
    left: i32,
    right: i32,
) -> Option<Box<ListNode>> {
    // slot je mesto u kom stoji čvor, a ne sam čvor. Posle hoda je to
    // mesto čvora broj left: head, ili polje next njegovog prethodnika.
    let mut slot = &mut head;
    for _ in 1..left {
        slot = &mut slot.as_mut().unwrap().next;
    }

    // Čvorovi se otkače jedan po jedan. Poslednji skinut je na vrhu.
    let mut rest = slot.take();
    let mut stack = Vec::with_capacity((right - left + 1) as usize);
    for _ in left..=right {
        let mut node = rest.unwrap();
        rest = node.next.take();
        stack.push(node);
    }

    // Sa vrha silaze obrnutim redom. insert upiše čvor u mesto i vrati
    // referencu na njega, pa je sledeće mesto njegovo polje next.
    while let Some(node) = stack.pop() {
        slot = &mut slot.insert(node).next;
    }
    // Iza poslednjeg ide deo liste koji nije ni diran.
    *slot = rest;
    head
}
