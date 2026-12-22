//! Nova lista se puni čvor po čvor: uvek prelazi manji od dva početka.
//! Vreme O(m + n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn merge_two_lists(
    // Iz obe liste se skidaju čvorovi, pa moraju da budu promenljive.
    mut list1: Option<Box<ListNode>>,
    mut list2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // tail je uvek prazno mesto na kraju rezultata.
    let mut head = None;
    let mut tail = &mut head;

    while let (Some(a), Some(b)) = (&list1, &list2) {
        // Iz koje liste se uzima? Kod jednakih vrednosti iz prve.
        let from = if a.val <= b.val {
            &mut list1
        } else {
            &mut list2
        };

        // Skini prvi čvor, a u listi ostavi njen ostatak.
        let mut node = from.take().unwrap();
        *from = node.next.take();

        // Stavi ga na kraj rezultata. Novo prazno mesto je iza njega.
        tail = &mut tail.insert(node).next;
    }

    // Jedna lista je prazna. Druga je već uređena i cela je veća od svega
    // u rezultatu, pa se nadoveže jednim upisom.
    *tail = list1.or(list2);
    head
}
