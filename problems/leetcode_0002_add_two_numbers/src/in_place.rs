//! Jedan prolaz bez nove liste: zbir se upisuje u čvorove prve liste.
//! Vreme O(max(m, n)), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn add_two_numbers(
    mut l1: Option<Box<ListNode>>,
    mut l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    let mut carry = 0;
    // slot je mesto u prvoj listi koje je na redu. U njemu je ili čvor sa
    // cifrom ili None, ako je prva lista kraća.
    let mut slot = &mut l1;

    // Kad druga lista nema više cifara i nema prenosa, ostatak prve liste
    // je već tačan i ne mora ni da se pročita.
    while l2.is_some() || carry > 0 {
        // Ako čvor postoji, koristimo njega. Ako ne, dodajemo nulu.
        let node = slot.get_or_insert_with(|| Box::new(ListNode::new(0)));

        let mut sum = node.val + carry;
        // take() preuzima čvor druge liste; on se na kraju bloka oslobađa.
        if let Some(other) = l2.take() {
            sum += other.val;
            l2 = other.next;
        }

        // Nova cifra ide preko stare, a desetica u sledeći korak.
        node.val = sum % 10;
        carry = sum / 10;

        // Pređi na sledeće mesto u prvoj listi.
        slot = &mut node.next;
    }
    l1
}
