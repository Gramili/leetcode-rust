//! Rekurzija: prvo sredi ostatak, pa odluči da li prvi čvor ostaje.
//! Vreme O(n), dodatna memorija O(n) za stek.

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn go(list: List) -> List {
        // Prazna lista je već sređena.
        let mut node = list?;

        // Posle ovoga iza čvora nema ponavljanja.
        let rest = go(node.next.take());

        // Ostatak počinje istom vrednošću? Onda je ovaj čvor višak: vrati
        // samo ostatak, a čvor se oslobodi na kraju funkcije.
        if rest.as_ref().is_some_and(|next| next.val == node.val) {
            return rest;
        }

        // Inače čvor ostaje, a iza njega dolazi sređen ostatak.
        node.next = rest;
        Some(node)
    }

    go(head)
}
