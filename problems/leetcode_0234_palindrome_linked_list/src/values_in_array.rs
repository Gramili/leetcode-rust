//! Preko niza: prepiši vrednosti, pa poredi sa oba kraja ka sredini.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn is_palindrome(
    // Lista je naša: čvorovi se troše jedan po jedan.
    head: Option<Box<ListNode>>,
) -> bool {
    let mut values = Vec::new();
    let mut rest = head;
    while let Some(node) = rest {
        values.push(node.val);
        // Ostatak se iznosi iz čvora, a sam čvor se oslobađa na kraju kruga.
        rest = node.next;
    }

    // Niz može da se čita i od kraja. Dovoljno je pola: srednji element
    // nema par, a druga polovina bi ponovila ista poređenja.
    let n = values.len();
    (0..n / 2).all(|i| values[i] == values[n - 1 - i])
}
