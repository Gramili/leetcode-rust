//! U mestu: iza svakog čvora izbaci sve sledeće sa istom vrednošću.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Čvor koji sigurno ostaje. Prvi uvek ostaje, pa početak liste
    // nikad ne mora da se menja.
    let mut current = head.as_mut();

    while let Some(node) = current {
        let val = node.val;

        // Izvadi sledeći čvor, ali samo ako ponavlja vrednost. Njegov
        // ostatak dolazi na njegovo mesto, pa se provera ponavlja.
        while let Some(copy) = node.next.take_if(|next| next.val == val) {
            node.next = copy.next;
        }

        // Sada je iza čvora druga vrednost ili kraj liste.
        current = node.next.as_mut();
    }

    head
}
