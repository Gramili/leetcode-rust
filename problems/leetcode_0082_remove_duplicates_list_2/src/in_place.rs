//! Mesto umesto čvora: gde počinje grupa, upiši ono što je iza nje.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Mesto u kom stoji prvi nerešen čvor: prvo head, a posle toga polje
    // next poslednjeg čvora koji ostaje.
    let mut slot = &mut head;

    while let Some(node) = slot.as_deref() {
        let val = node.val;
        if node.next.as_ref().is_some_and(|next| next.val == val) {
            // Grupa: vadi čvorove dok imaju tu vrednost, i prvi među njima.
            // Na isto mesto svaki put dolazi ostatak liste.
            while let Some(copy) = slot.take_if(|first| first.val == val) {
                *slot = copy.next;
            }
        } else {
            // Čvor je jedini: ostaje, i mesto se pomera iza njega.
            slot = &mut slot.as_mut().unwrap().next;
        }
    }

    head
}
