//! Rekurzija nad poravnatim listama: prenos se vraća iz poziva.
//! Vreme O(m + n), dodatna memorija O(max(m, n)) na stack-u.

use leetcode_types::ListNode;

pub fn add_two_numbers(
    mut l1: Option<Box<ListNode>>,
    mut l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    fn length(mut list: &Option<Box<ListNode>>) -> usize {
        let mut count = 0;
        while let Some(node) = list {
            count += 1;
            list = &node.next;
        }
        count
    }

    /// Doda `short` broju `long` i vrati prenos. Prvih `gap` cifara dužeg
    /// broja nema para u kraćem.
    fn add(long: &mut Option<Box<ListNode>>, short: &Option<Box<ListNode>>, gap: usize) -> i32 {
        // Iza poslednje cifre: ništa se ne prenosi.
        let Some(node) = long else { return 0 };
        let total = match short {
            // Kraći broj počinje tek posle razmaka.
            Some(other) if gap == 0 => node.val + other.val + add(&mut node.next, &other.next, 0),
            _ => node.val + add(&mut node.next, short, gap - 1),
        };
        node.val = total % 10;
        total / 10
    }

    let (mut m, mut n) = (length(&l1), length(&l2));
    if m < n {
        (l1, l2) = (l2, l1);
        (m, n) = (n, m);
    }
    match add(&mut l1, &l2, m - n) {
        0 => l1,
        // Prenos je izašao i iz najviše cifre.
        carry => Some(Box::new(ListNode {
            val: carry,
            next: l1,
        })),
    }
}
