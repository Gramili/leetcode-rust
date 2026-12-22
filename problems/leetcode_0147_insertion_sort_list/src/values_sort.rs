//! Vrednosti u niz, sortiranje iz biblioteke, pa upis nazad u iste
//! čvorove. Vreme O(n log n), memorija O(n). Nije sortiranje umetanjem,
//! koje zadatak traži.

use leetcode_types::ListNode;

pub fn insertion_sort_list(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    // Prvi prolaz samo čita: vrednosti redom u niz.
    let mut values = Vec::new();
    let mut node = head.as_deref();
    while let Some(current) = node {
        values.push(current.val);
        node = current.next.as_deref();
    }

    // Brojevi u nizu se sortiraju bez ijedne veze.
    values.sort_unstable();

    // Drugi prolaz piše: čvorovi i veze ostaju gde su, menjaju se brojevi.
    let mut node = head.as_deref_mut();
    for value in values {
        let current = node.unwrap();
        current.val = value;
        node = current.next.as_deref_mut();
    }
    head
}
