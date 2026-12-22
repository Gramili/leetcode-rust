//! Rekurzija: prvo sredi ostatak, pa odluči da li prvi čvor ostaje.
//! Vreme O(n), dodatna memorija O(n) za otvorene pozive.

use leetcode_types::ListNode;

pub fn remove_elements(
    // Lista je naša: čvorovi idu u pozive i vraćaju se iz njih.
    head: Option<Box<ListNode>>,
    val: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn clean(list: List, val: i32) -> List {
        // Prazna lista je već sređena.
        let mut node = list?;

        // Posle ovog reda iza čvora nema nijednog viška.
        node.next = clean(node.next.take(), val);

        if node.val == val {
            // Višak: pozivalac dobija samo ono iza njega.
            node.next
        } else {
            // Ostaje, zajedno sa sređenim ostatkom.
            Some(node)
        }
    }

    clean(head, val)
}
