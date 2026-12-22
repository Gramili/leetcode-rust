//! Stek: skupi k čvorova, pa ih vrati obrnutim redom.
//! Vreme O(n), dodatna memorija O(k).

use leetcode_types::ListNode;

pub fn reverse_k_group(
    // Lista je naša: čvorovi se iz nje sele u rezultat.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    let k = k as usize;
    let mut result = None;

    // Mesto na kraju rezultata, u koje staje sledeći čvor.
    let mut tail = &mut result;
    let mut stack = Vec::with_capacity(k);

    while let Some(mut node) = head {
        head = node.next.take();
        stack.push(node);

        // Grupa je puna. Poslednji stavljen izlazi prvi, pa se ona sama
        // obrne dok se prazni.
        if stack.len() == k {
            while let Some(node) = stack.pop() {
                tail = &mut tail.insert(node).next;
            }
        }
    }

    // Ostatak nije puna grupa: ide od dna steka, dakle starim redom.
    for rest in stack {
        tail = &mut tail.insert(rest).next;
    }

    result
}
