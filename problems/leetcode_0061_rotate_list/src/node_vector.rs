//! Rastavi listu na čvorove, okreni niz za k mesta, pa ih opet poveži.
//! Vreme O(n), dodatna memorija O(n), gde je n dužina liste.

use leetcode_types::ListNode;

pub fn rotate_right(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    // Otkači čvor po čvor. Posle petlje je head prazan, a svaki čvor je
    // u nizu, sam za sebe.
    let mut nodes = Vec::new();
    while let Some(mut node) = head {
        head = node.next.take();
        nodes.push(node);
    }

    // Deljenje nulom bi prekinulo program, pa prazna lista izlazi ovde.
    if nodes.is_empty() {
        return None;
    }

    // Metoda isečaka koja radi baš ono što zadatak traži. Njen argument ne
    // sme da bude veći od dužine, pa ide ostatak pri deljenju.
    let shift = k as usize % nodes.len();
    nodes.rotate_right(shift);

    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }
    head
}
