//! Preko niza: čvorovi se otkače u niz, pa se povežu novim redom.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn odd_even_list(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(Some(node));
    }

    // U nizu se broji od nule, pa neparna mesta iz zadatka (1, 3, 5...)
    // ovde imaju indekse 0, 2, 4..., a parna 1, 3, 5...
    let odd = (0..nodes.len()).step_by(2);
    let even = (1..nodes.len()).step_by(2);

    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.
    for i in odd.chain(even).rev() {
        let mut node = nodes[i].take()?;
        node.next = head;
        head = Some(node);
    }
    head
}
