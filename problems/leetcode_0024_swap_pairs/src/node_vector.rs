//! Čvorovi u nizu: premesti ih u Vec, zameni susede i ponovo poveži.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn swap_pairs(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }

    // Niz se deli na komade od tačno dva čvora. Ako je broj čvorova
    // neparan, poslednji ne ulazi ni u jedan komad i ostaje gde jeste.
    for pair in nodes.chunks_exact_mut(2) {
        pair.swap(0, 1);
    }

    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }

    head
}
