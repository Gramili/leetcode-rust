//! Izmena u mestu: iseci deo, okreni mu strelice i vrati ga.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn reverse_between(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    left: i32,
    right: i32,
) -> Option<Box<ListNode>> {
    // Mesto u kom stoji čvor broj left. Za left = 1 je to sam head, pa
    // početak liste nije poseban slučaj.
    let mut slot = &mut head;
    for _ in 1..left {
        slot = &mut slot.as_mut().unwrap().next; // ka početku dela
    }

    // Rez: sve od početka dela je otkačeno, a u listi ostaje rupa.
    let mut rest = slot.take();

    // Čvorovi iz dela se skidaju sa ostatka i slažu jedan ispred drugog.
    // Ko je prvi skinut, završi poslednji, pa se redosled obrne.
    let mut done = None;
    for _ in left..=right {
        let mut node = rest.unwrap();
        rest = node.next.take();
        node.next = done;
        done = Some(node);
    }

    // Rupa se popuni obrnutim delom.
    *slot = done;

    // Kraj dela je sada onaj čvor koji je bio prvi. Do njega se ide kroz
    // sam deo, i tu se prikači ostatak, koji nije ni diran.
    for _ in left..=right {
        slot = &mut slot.as_mut().unwrap().next; // ka kraju dela
    }
    *slot = rest;
    head
}
