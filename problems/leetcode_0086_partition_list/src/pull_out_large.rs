//! Izvlačenje: mali čvorovi ostaju gde jesu, a veliki se vade iz liste.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn partition(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    x: i32,
) -> Option<Box<ListNode>> {
    // Izvađeni čvorovi i prazno mesto na njihovom kraju.
    let mut large = None;
    let mut large_end = &mut large;

    // Mesto u kom stoji čvor koji se gleda.
    let mut slot = &mut head;

    while let Some(node) = slot.as_mut() {
        if node.val < x {
            // Mali čvor ostaje, i nijedna veza se ne menja.
            slot = &mut slot.as_mut().unwrap().next;
        } else {
            // Na mesto velikog dolazi ostatak liste, a čvor ide na kraj
            // izvađenih.
            let rest = node.next.take();
            let node = std::mem::replace(slot, rest).unwrap();
            large_end = &mut large_end.insert(node).next;
        }
    }

    // Stigli smo do kraja malih: tu se vraćaju veliki.
    *slot = large;
    head
}
