//! Preseci listu na pola, obrni drugu polovinu, pa isprepleti polovine.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn reorder_list(head: &mut Option<Box<ListNode>>) {
    // Dužina, samo čitanjem.
    let mut length = 0usize;
    let mut at = head.as_deref();
    while let Some(node) = at {
        length += 1;
        at = node.next.as_deref();
    }

    // Prednja polovina zadržava sredinu kad je dužina neparna.
    let mut slot = &mut *head;
    for _ in 0..length.div_ceil(2) {
        slot = &mut slot.as_mut().unwrap().next;
    }
    let mut rest = slot.take();

    // Obrtanje zadnje polovine: svaki čvor staje ispred prethodnih.
    let mut back = None;
    while let Some(mut node) = rest {
        rest = node.next.take();
        node.next = back;
        back = Some(node);
    }

    // Preplitanje: iza svakog prednjeg čvora po jedan iz obrnute.
    let mut front = head.as_deref_mut();
    while let Some(node) = front {
        let Some(mut other) = back else { break };
        back = other.next.take();
        other.next = node.next.take();
        front = node.next.insert(other).next.as_deref_mut();
    }
}
