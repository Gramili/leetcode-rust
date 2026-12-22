//! Rekurzija: saberi prve cifre, a ostatak prepusti istoj funkciji.
//! Vreme O(max(m, n)), dodatna memorija O(max(m, n)) na stack-u poziva.

use leetcode_types::ListNode;

pub fn add_two_numbers(
    l1: Option<Box<ListNode>>,
    l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Razdvaja listu na prvu cifru i ostatak. Prazna lista daje cifru 0
    // i opet praznu listu, pa kraći broj ne traži poseban slučaj.
    fn split(list: Option<Box<ListNode>>) -> (i32, Option<Box<ListNode>>) {
        match list {
            Some(node) => (node.val, node.next),
            None => (0, None),
        }
    }

    // LeetCode potpis nema mesta za prenos, pa ga nosi unutrašnja funkcija.
    fn add(
        l1: Option<Box<ListNode>>,
        l2: Option<Box<ListNode>>,
        carry: i32,
    ) -> Option<Box<ListNode>> {
        // Nema više cifara ni prenosa: ovde se rezultat završava.
        if l1.is_none() && l2.is_none() && carry == 0 {
            return None;
        }

        let (x, rest1) = split(l1);
        let (y, rest2) = split(l2);
        let sum = x + y + carry;

        // Čvor za ovu cifru čeka da dublji poziv vrati ostatak rezultata.
        let mut node = Box::new(ListNode::new(sum % 10));
        node.next = add(rest1, rest2, sum / 10);
        Some(node)
    }

    // Na mestu jedinica još nema prenosa.
    add(l1, l2, 0)
}
