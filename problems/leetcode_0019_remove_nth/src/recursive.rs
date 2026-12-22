//! Rekurzija: siđi do kraja, pa broji čvorove pri povratku.
//! Vreme O(L), dodatna memorija O(L) za stek.

use leetcode_types::ListNode;

pub fn remove_nth_from_end(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
    n: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Vraća listu bez n-tog čvora od kraja i broj čvorova u njoj pre
    /// uklanjanja.
    fn go(list: List, n: i32) -> (List, i32) {
        // Kraj liste: odavde počinje brojanje.
        let Some(mut node) = list else {
            return (None, 0);
        };

        // Prvo reši ostatak. Tek kad se on vrati, zna se koliko čvorova
        // stoji iza ovog.
        let (rest, after) = go(node.next.take(), n);
        let position = after + 1;

        if position == n {
            // Ovaj čvor se preskače: prethodni dobija ostatak iza njega.
            (rest, position)
        } else {
            node.next = rest;
            (Some(node), position)
        }
    }

    go(head, n).0
}
