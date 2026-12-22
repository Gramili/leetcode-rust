//! Čuvar: čvorovi koji ostaju prelaze iza lažnog prvog čvora.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn remove_elements(
    // Lista je naša: čvorovi se skidaju sa nje jedan po jedan.
    mut head: Option<Box<ListNode>>,
    val: i32,
) -> Option<Box<ListNode>> {
    // Lažni čvor. Zbog njega rezultat uvek ima poslednji čvor, i dok je
    // prazan. Broj u njemu se nikad ne čita.
    let mut guard = ListNode::new(0);
    let mut last = &mut guard;

    while let Some(mut node) = head {
        // Skini čvor: ono iza njega je novi početak neobrađenog dela.
        head = node.next.take();

        if node.val != val {
            // Ostaje: staje iza poslednjeg, i sam postaje poslednji.
            last = last.next.insert(node);
        }
        // Višak se oslobodi ovde, na kraju kruga.
    }

    // Sam čuvar nije deo rezultata.
    guard.next
}
