//! Dve liste: mali čvorovi idu na kraj prve, veliki na kraj druge.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn partition(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
    x: i32,
) -> Option<Box<ListNode>> {
    let (mut small, mut large) = (None, None);

    // Za svaku listu se pamti prazno mesto na njenom kraju.
    let mut small_end = &mut small;
    let mut large_end = &mut large;

    while let Some(mut node) = head {
        // Odvoji prvi čvor od ostatka.
        head = node.next.take();

        // Upiši ga na kraj njegove liste i pređi na novo prazno mesto.
        if node.val < x {
            small_end = &mut small_end.insert(node).next;
        } else {
            large_end = &mut large_end.insert(node).next;
        }
    }

    // Na kraj malih dolazi cela lista velikih.
    *small_end = large;
    small
}
