//! Pomeraj jedan po jedan čvor: poslednji pređe na početak, i tako k puta.
//! Vreme O(n²), dodatna memorija O(1), gde je n dužina liste.

use leetcode_types::ListNode;

pub fn rotate_right(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    // Dužina je potrebna da bi se k smanjilo. Prolaz samo čita.
    let mut length = 0;
    let mut current = &head;
    while let Some(node) = current {
        length += 1;
        current = &node.next;
    }

    // Prazna lista nema ostatak pri deljenju, a ni šta da se pomera.
    if length == 0 {
        return head;
    }

    // Posle length pomeranja lista je opet ista, pa se broji samo ostatak.
    // Bez toga bi k = 2 000 000 000 značilo dve milijarde prolaza.
    for _ in 0..k % length {
        // Dođi do mesta u kom stoji poslednji čvor. Pošto svaki čvor zna
        // samo za sledećeg, to svaki put znači hod kroz celu listu.
        let mut slot = &mut head;
        while slot.as_ref().unwrap().next.is_some() {
            slot = &mut slot.as_mut().unwrap().next;
        }

        // Izvadi ga, zakači celu listu iza njega i proglasi ga početkom.
        let mut last = slot.take().unwrap();
        last.next = head;
        head = Some(last);
    }
    head
}
