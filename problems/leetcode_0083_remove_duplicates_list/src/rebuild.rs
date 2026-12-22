//! Preko niza: prepiši vrednosti, pozovi dedup i napravi novu listu.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Iz ulazne liste se samo čitaju vrednosti.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Prepiši sve vrednosti redom.
    let mut values = Vec::new();
    let mut node = head.as_deref();
    while let Some(current) = node {
        values.push(current.val);
        node = current.next.as_deref();
    }

    // Gotova metoda briše element koji je jednak prethodnom. Pošto je niz
    // sortiran, jednaki su uvek jedan do drugog.
    values.dedup();

    // Gradi od poslednje vrednosti: ostatak iza čvora je tada već gotov.
    let mut result = None;
    for val in values.into_iter().rev() {
        result = Some(Box::new(ListNode { val, next: result }));
    }
    result
}
