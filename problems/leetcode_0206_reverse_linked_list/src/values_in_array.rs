//! Preko niza: prepiši vrednosti, pa ih upiši nazad obrnutim redom.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn reverse_list(
    // Čvorovi ostaju gde jesu, menjaju se samo brojevi u njima.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Prvi prolaz: vrednosti redom u niz.
    let mut values = Vec::new();
    let mut current = head.as_deref();
    while let Some(node) = current {
        values.push(node.val);
        current = node.next.as_deref();
    }

    // Drugi prolaz: lista ide od početka, a niz se čita od kraja.
    let mut current = head.as_deref_mut();
    for val in values.into_iter().rev() {
        let node = current.unwrap(); // vrednosti ima koliko i čvorova
        node.val = val;
        current = node.next.as_deref_mut();
    }
    head
}
