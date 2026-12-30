//! Obrni listu, dodaj jedan od kraja prema početku, pa je opet obrni.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    fn reverse(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
        let mut rest = head;
        let mut reversed = None;
        while let Some(mut node) = rest {
            rest = node.next.take();
            node.next = reversed;
            reversed = Some(node);
        }
        reversed
    }

    // Sada je prva cifra jedinica, pa prenos ide u smeru strelica.
    let mut digits = reverse(head);
    let mut spot = &mut digits;
    while spot.as_ref().is_some_and(|node| node.val == 9) {
        let node = spot.as_mut().unwrap();
        // Devetka postaje nula, a jedinica ide na sledeću cifru.
        node.val = 0;
        spot = &mut node.next;
    }
    // Manja cifra upije prenos. Ako cifara više nema, bile su same devetke,
    // pa se na kraj doda nula, i ona postane jedinica.
    spot.get_or_insert_with(|| Box::new(ListNode::new(0))).val += 1;
    reverse(digits)
}
