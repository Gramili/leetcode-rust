//! Izvlačenje: neparni čvorovi ostaju u listi, a svaki drugi se vadi.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn odd_even_list(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Izvađeni čvorovi i prazno mesto na njihovom kraju.
    let mut even = None;
    let mut even_end = &mut even;

    // Mesto u kom stoji sledeći neparni čvor.
    let mut slot = &mut head;

    while let Some(odd) = slot {
        // Neparni ostaje gde jeste. Iza njega je parni, ako ga ima.
        slot = &mut odd.next;
        if let Some(mut node) = slot.take() {
            // Na mesto parnog dolazi ostatak, a on ide među izvađene.
            *slot = node.next.take();
            even_end = &mut even_end.insert(node).next;
        }
    }

    // Stigli smo iza poslednjeg neparnog: tu dolaze parni.
    *slot = even;
    head
}
