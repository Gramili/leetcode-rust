//! Mesto umesto čvora: gde stoji višak, upiši ono što je iza njega.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn remove_elements(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    val: i32,
) -> Option<Box<ListNode>> {
    // Mesto u kom stoji prvi neproveren čvor: prvo sam head, a posle toga
    // polje next poslednjeg čvora koji ostaje.
    let mut slot = &mut head;

    loop {
        // Dok je na tom mestu višak, izvadi ga i dovedi sledeći. Mesto se
        // pri tom ne pomera, jer i sledeći može da bude višak.
        while let Some(extra) = slot.take_if(|node| node.val == val) {
            *slot = extra.next;
        }

        // Ovde je čvor koji ostaje, ili kraj liste.
        let Some(node) = slot else { break };
        slot = &mut node.next;
    }

    head
}
