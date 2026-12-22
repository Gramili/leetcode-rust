//! Dva prolaza: prvi izbroji čvorove, drugi stane na pravom mestu.
//! Vreme O(L), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn remove_nth_from_end(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    n: i32,
) -> Option<Box<ListNode>> {
    // Prvi prolaz samo čita, pa je dovoljna obična referenca.
    let mut length = 0;
    let mut current = &head;
    while let Some(node) = current {
        length += 1;
        current = &node.next;
    }

    // Drugi prolaz: slot je mesto u kom stoji čvor, a ne sam čvor. Na
    // početku je to head, pa ni uklanjanje prvog nije poseban slučaj.
    let mut slot = &mut head;
    for _ in 0..length - n {
        slot = &mut slot.as_mut().unwrap().next;
    }

    // Izvadi čvor, a na njegovo mesto stavi ostatak liste iza njega.
    *slot = slot.take().and_then(|node| node.next);
    head
}
