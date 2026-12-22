//! Svi čvorovi u red sa dva kraja, pa se lista ponovo slaže uzimajući
//! naizmenično sa prednjeg i sa zadnjeg kraja.
//! Vreme O(n), dodatna memorija O(n) za red.

use leetcode_types::ListNode;
use std::collections::VecDeque;

pub fn reorder_list(head: &mut Option<Box<ListNode>>) {
    // Skida se čvor po čvor; svaki ulazi u red bez svog repa.
    let mut nodes = VecDeque::new();
    let mut rest = head.take();
    while let Some(mut node) = rest {
        rest = node.next.take();
        nodes.push_back(node);
    }

    // Prazno mesto u koje staje sledeći čvor: prvo head, zatim next
    // poslednjeg postavljenog.
    let mut slot = head;
    let mut from_front = true;
    loop {
        let node = if from_front {
            nodes.pop_front()
        } else {
            nodes.pop_back()
        };
        let Some(node) = node else { break };
        slot = &mut slot.insert(node).next;
        from_front = !from_front;
    }
}
