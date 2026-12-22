//! Umetanje u niz: čvorovi idu u Vec, mesto se nalazi binarnom
//! pretragom, a veze se prave tek na kraju.
//! Vreme O(n²) zbog pomeranja (O(n log n) poređenja), memorija O(n).

use leetcode_types::ListNode;

pub fn insertion_sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    // Uređeni deo je niz adresa čvorova: do sredine se stiže odmah.
    let mut nodes: Vec<Box<ListNode>> = Vec::new();
    let mut rest = head;
    while let Some(mut node) = rest {
        rest = node.next.take();
        // Binarna pretraga: prvo mesto iza svih manjih ili jednakih.
        let at = nodes.partition_point(|placed| placed.val <= node.val);
        // Sve desno od mesta se pomeri za jedno polje, jednim kopiranjem
        // memorije, a ne korak po korak.
        nodes.insert(at, node);
    }

    // Veze se prave otpozadi: svaki čvor odmah dobije svoj nastavak.
    let mut sorted = None;
    while let Some(mut node) = nodes.pop() {
        node.next = sorted;
        sorted = Some(node);
    }
    sorted
}
