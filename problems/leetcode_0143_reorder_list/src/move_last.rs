//! Bez pamćenja: posle svakog čvora iz prednjeg dela umetni trenutno
//! poslednji čvor liste. Do njega se svaki put hoda iz početka.
//! Vreme O(n²), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn reorder_list(head: &mut Option<Box<ListNode>>) {
    let mut at = head.as_deref_mut();
    while let Some(node) = at {
        // Iza ovog čvora su manje od dva čvora: ništa više ne putuje.
        let tail = node.next.as_ref().and_then(|next| next.next.as_ref());
        if tail.is_none() {
            break;
        }
        // Mesto u kom stoji poslednji čvor liste.
        let mut slot = &mut node.next;
        while slot.as_ref().is_some_and(|last| last.next.is_some()) {
            slot = &mut slot.as_mut().unwrap().next;
        }
        let mut last = slot.take().unwrap();
        // Poslednji staje odmah iza ovog čvora, ispred ostatka.
        last.next = node.next.take();
        // Sledeći čvor iz prednjeg dela je iza upravo umetnutog.
        at = node.next.insert(last).next.as_deref_mut();
    }
}
