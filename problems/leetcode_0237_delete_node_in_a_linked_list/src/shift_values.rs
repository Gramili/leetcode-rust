//! Kao brisanje iz niza: sve vrednosti iza čvora se pomere za jedno mesto,
//! a poslednji čvor se odseče. Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn delete_node(
    // Samo ovaj čvor: prethodnik se odavde ne vidi.
    node: &mut ListNode,
) {
    let mut current = node;
    loop {
        // Vrednost sledećeg dolazi na jedno mesto ranije.
        let next = current.next.as_deref().expect("čvor nije poslednji");
        current.val = next.val;
        if next.next.is_none() {
            break;
        }
        current = current.next.as_deref_mut().unwrap();
    }
    // Poslednja vrednost sada stoji dvaput, pa je poslednji čvor višak.
    current.next = None;
}
