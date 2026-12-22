//! Svi čvorovi u jedan niz, sortiranje, pa ponovno povezivanje.
//! Vreme O((m + n) log(m + n)), dodatna memorija O(m + n).

use leetcode_types::ListNode;

pub fn merge_two_lists(
    // Obe liste su naše: smeju da se rastave na čvorove.
    list1: Option<Box<ListNode>>,
    list2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Otkači sve čvorove, prvo iz jedne, pa iz druge liste. U niz idu sami
    // čvorovi, pa se nijedan ne kopira.
    let mut nodes = Vec::new();
    for mut list in [list1, list2] {
        while let Some(mut node) = list {
            list = node.next.take();
            nodes.push(node);
        }
    }

    // To što su obe liste već bile uređene ovde niko ne pominje.
    nodes.sort_by_key(|node| node.val);

    // Poveži ih od poslednjeg ka prvom: svaki dobija već gotov ostatak.
    let mut head = None;
    while let Some(mut node) = nodes.pop() {
        node.next = head;
        head = Some(node);
    }
    head
}
