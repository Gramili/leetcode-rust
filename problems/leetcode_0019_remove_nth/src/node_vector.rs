//! Rastavi listu na čvorove, izbaci jedan iz niza, pa ih opet poveži.
//! Vreme O(L), dodatna memorija O(L), gde je L dužina liste.

use leetcode_types::ListNode;

pub fn remove_nth_from_end(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
    n: i32,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Posle petlje je head prazan, a svaki čvor je
    // u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }

    // U nizu se mesto od kraja odmah pretvara u mesto od početka.
    let index = nodes.len() - n as usize;
    nodes.remove(index);

    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }
    head
}
