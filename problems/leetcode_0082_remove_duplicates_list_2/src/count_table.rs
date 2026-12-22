//! Prebrojavanje: prvi prolaz broji vrednosti, drugi izbacuje ponovljene.
//! Vreme O(n), dodatna memorija O(K), gde je K broj mogućih vrednosti.

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Vrednosti su od -100 do 100, dakle njih 201. Dodavanjem 100 svaka
    // postaje indeks od 0 do 200.
    let index = |val: i32| (val + 100) as usize;
    let mut count = [0u16; 201];

    // Prvi prolaz samo čita.
    let mut node = head.as_deref();
    while let Some(current) = node {
        count[index(current.val)] += 1;
        node = current.next.as_deref();
    }

    // Drugi prolaz: slot je mesto u kom stoji čvor o kom se odlučuje.
    let mut slot = &mut head;
    while let Some(current) = slot.as_deref() {
        if count[index(current.val)] == 1 {
            // Jedini je sa tom vrednošću: ostaje, pređi na sledeće mesto.
            slot = &mut slot.as_mut().unwrap().next;
        } else {
            // Na mesto čvora dolazi njegov ostatak. slot se ne pomera.
            *slot = slot.take().unwrap().next;
        }
    }

    head
}
