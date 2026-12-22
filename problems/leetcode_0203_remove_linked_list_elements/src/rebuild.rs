//! Preko niza: sakupi vrednosti koje ostaju, pa napravi novu listu.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn remove_elements(
    // Iz ulazne liste se samo čitaju vrednosti.
    head: Option<Box<ListNode>>,
    val: i32,
) -> Option<Box<ListNode>> {
    // Sa strane se prepisuje samo ono što ostaje.
    let mut kept = Vec::new();
    let mut current = head.as_deref();
    while let Some(node) = current {
        if node.val != val {
            kept.push(node.val);
        }
        current = node.next.as_deref();
    }

    // Nova lista nastaje od kraja: ostatak iza čvora je tada već gotov, pa
    // mu se samo preda.
    let mut result = None;
    for val in kept.into_iter().rev() {
        result = Some(Box::new(ListNode { val, next: result }));
    }
    result
}
