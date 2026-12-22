//! Umetanje od početka: svaki čvor traži mesto od prvog u uređenom delu.
//! Vreme O(n²), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    // Uređeni deo je posebna lista. Na početku je prazan, a čvorovi u
    // njega prelaze jedan po jedan, redom kojim stoje u ulazu.
    let mut sorted: Option<Box<ListNode>> = None;
    let mut rest = head;
    while let Some(mut node) = rest {
        // Čvor se otkači, a ostatak ulaza sačeka sledeći krug.
        rest = node.next.take();

        // Mesto je prvo polje u kom stoji veći čvor, ili kraj liste.
        // Jednaki ostaju ispred, pa je redosled jednakih sačuvan.
        let mut slot = &mut sorted;
        while slot.as_ref().is_some_and(|next| next.val <= node.val) {
            slot = &mut slot.as_mut().unwrap().next;
        }

        // Umetanje: čvor preuzme sve iza mesta, pa stane na njega.
        node.next = slot.take();
        *slot = Some(node);
    }
    sorted
}
