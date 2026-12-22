//! Hodaj po jednoj listi, a kad druga ima manji broj, zameni ostatke.
//! Vreme O(m + n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn merge_two_lists(
    // Rezultat se gradi u prvoj listi, bez nove.
    mut list1: Option<Box<ListNode>>,
    // Druga uvek čuva ostatak koji još nije na redu.
    mut list2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // slot je mesto do kog je rezultat gotov. U njemu stoji ostatak liste
    // po kojoj se trenutno ide.
    let mut slot = &mut list1;

    while let Some(other) = &list2 {
        // Dok su čvorovi ispod slota dovoljno mali, već stoje gde treba.
        // Preko njih se samo pređe, bez ijednog upisa.
        while slot.as_ref().is_some_and(|node| node.val <= other.val) {
            slot = &mut slot.as_mut().unwrap().next;
        }

        // Sada je manji početak u drugoj listi, ili je ova potrošena.
        // Ostaci menjaju mesta, pa se nastavlja po onom drugom.
        std::mem::swap(slot, &mut list2);
    }

    // Druga je prazna, pa je sve što postoji u rezultatu.
    list1
}
