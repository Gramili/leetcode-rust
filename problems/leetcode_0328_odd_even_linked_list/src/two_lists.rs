//! Dve liste: čvorovi idu naizmenično na kraj prve i na kraj druge.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn odd_even_list(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    let (mut odd, mut even) = (None, None);

    // Za svaku listu se pamti prazno mesto na njenom kraju.
    let mut odd_end = &mut odd;
    let mut even_end = &mut even;
    let mut is_odd = true;

    while let Some(mut node) = head {
        // Odvoji prvi čvor od ostatka.
        head = node.next.take();

        // Upiši ga na kraj liste koja je na redu.
        if is_odd {
            odd_end = &mut odd_end.insert(node).next;
        } else {
            even_end = &mut even_end.insert(node).next;
        }
        is_odd = !is_odd;
    }

    // Na kraj neparnih dolazi cela lista parnih.
    *odd_end = even;
    odd
}
