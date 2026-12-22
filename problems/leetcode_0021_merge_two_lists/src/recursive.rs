//! Rekurzija: manji početak ide prvi, a ostatak se spaja na isti način.
//! Vreme O(m + n), dodatna memorija O(m + n) za stek.

use leetcode_types::ListNode;

pub fn merge_two_lists(
    // Liste idu u rekurziju i vraćaju se iz nje spojene.
    list1: Option<Box<ListNode>>,
    list2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn merge(list1: List, list2: List) -> List {
        match (list1, list2) {
            // Ako je jedna lista prazna, odgovor je druga, cela. Kad su
            // obe prazne, vraća se None.
            (None, rest) | (rest, None) => rest,

            (Some(mut a), Some(mut b)) => {
                if a.val <= b.val {
                    // Čvor a je najmanji od svih. Iza njega dolazi sve
                    // ostalo, spojeno: njegov ostatak i cela druga lista.
                    a.next = merge(a.next.take(), Some(b));
                    Some(a)
                } else {
                    // Isto, samo je najmanji čvor u drugoj listi.
                    b.next = merge(Some(a), b.next.take());
                    Some(b)
                }
            }
        }
    }

    merge(list1, list2)
}
