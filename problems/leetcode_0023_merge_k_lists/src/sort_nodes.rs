//! Svi čvorovi iz svih lista u jedan niz, sortiranje, pa povezivanje.
//! Vreme O(n log n), dodatna memorija O(n), gde je n ukupan broj čvorova.

use leetcode_types::ListNode;

pub fn merge_k_lists(
    // Liste su naše: smeju da se rastave na čvorove.
    lists: Vec<Option<Box<ListNode>>>,
) -> Option<Box<ListNode>> {
    // Otkači sve čvorove, listu po listu. Prazne liste ne daju ništa.
    let mut nodes = Vec::new();
    for mut list in lists {
        while let Some(mut node) = list {
            list = node.next.take();
            nodes.push(node);
        }
    }

    // Sortiranje ne zna da je niz sastavljen od uređenih delova, ali ih
    // biblioteka sama prepozna ako su dovoljno dugi.
    nodes.sort_by_key(|node| node.val);

    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.
    let mut head = None;
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }
    head
}
