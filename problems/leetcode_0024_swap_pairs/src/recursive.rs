//! Rekurzija: zameni prva dva čvora, a ostatak liste prepusti sebi.
//! Vreme O(n), dodatna memorija O(n) za stek.

use leetcode_types::ListNode;

pub fn swap_pairs(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn go(list: List) -> List {
        // Prazna lista: nema šta da se menja.
        let mut first = list?;

        // Jedan jedini čvor nema para, pa ostaje kako jeste.
        let Some(mut second) = first.next.take() else {
            return Some(first);
        };

        // Prvi ide iza para, pa na njega dolazi sređen ostatak.
        first.next = go(second.next.take());

        // Drugi dolazi napred, a iza njega je onaj koji je bio prvi.
        second.next = Some(first);
        Some(second)
    }

    go(head)
}
