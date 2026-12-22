//! Umetanje od poslednjeg mesta: potraga kreće od prethodno umetnutog
//! čvora, a od početka samo kad je novi manji od njega.
//! Vreme O(n²), za uređen ili obrnut ulaz O(n); dodatna memorija O(1).
//! Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    let mut sorted: Option<Box<ListNode>> = None;
    // Polje odmah iza prethodno umetnutog čvora, i njegova vrednost. Sve
    // ispred tog polja je manje ili jednako toj vrednosti.
    let mut slot = &mut sorted;
    let mut last = i32::MIN;
    let mut rest = head;
    while let Some(mut node) = rest {
        rest = node.next.take();

        // Novi je manji od poslednjeg: mesto mu je negde ispred, a lista
        // se ne čita unazad, pa potraga kreće od početka.
        if node.val < last {
            slot = &mut sorted;
        }
        // Napred dok je čvor na mestu manji ili jednak novom.
        while slot.as_ref().is_some_and(|next| next.val <= node.val) {
            slot = &mut slot.as_mut().unwrap().next;
        }

        // Čvor staje na mesto, a polje iza njega je polazna tačka za
        // sledeći.
        last = node.val;
        node.next = slot.take();
        slot = &mut slot.insert(node).next;
    }
    sorted
}
