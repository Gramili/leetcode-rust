//! Preko nizova: podeli čvorove metodom partition, pa ih ponovo poveži.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn partition(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
    x: i32,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Svaki je posle toga u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }

    // Levo idu čvorovi za koje uslov važi, desno ostali. U oba niza
    // ostaje redosled iz ulaza.
    let (mut result, large) = nodes
        .into_iter()
        .partition::<Vec<_>, _>(|node| node.val < x);
    result.extend(large);

    // Povezuj od poslednjeg: ostatak iza čvora je tada već gotov.
    while let Some(mut node) = result.pop() {
        node.next = head;
        head = Some(node);
    }

    head
}
