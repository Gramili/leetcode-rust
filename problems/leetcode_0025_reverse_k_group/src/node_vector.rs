//! Čvorovi u nizu: premesti ih u Vec, obrni komade i ponovo poveži.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn reverse_k_group(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }

    // Komadi imaju tačno po k čvorova. Višak na kraju, ako ga ima, ne ulazi
    // ni u jedan, a baš to zadatak i traži.
    for group in nodes.chunks_exact_mut(k as usize) {
        group.reverse();
    }

    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }

    head
}
