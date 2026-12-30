//! Obrni obe liste, pa saberi od jedinica; čvorovi se koriste ponovo.
//! Vreme O(m + n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn add_two_numbers(
    l1: Option<Box<ListNode>>,
    l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    /// Skida prvi čvor sa liste; lista počinje od sledećeg.
    fn pop(list: &mut Option<Box<ListNode>>) -> Option<Box<ListNode>> {
        let mut node = list.take()?;
        *list = node.next.take();
        Some(node)
    }

    fn reverse(mut list: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
        let mut reversed = None;
        while let Some(mut node) = pop(&mut list) {
            node.next = reversed;
            reversed = Some(node);
        }
        reversed
    }

    // Sada su na početku jedinice, i prenos ide u smeru strelica.
    let (mut a, mut b) = (reverse(l1), reverse(l2));
    let (mut sum, mut carry) = (None, 0);
    while a.is_some() || b.is_some() || carry > 0 {
        let (x, y) = (pop(&mut a), pop(&mut b));
        // Kraća lista ispred svojih cifara kao da ima nule.
        let digit = |node: &Option<Box<ListNode>>| match node {
            Some(node) => node.val,
            None => 0,
        };
        let total = digit(&x) + digit(&y) + carry;
        carry = total / 10;
        // Nov čvor treba jedino kad je ostao samo prenos.
        let spare = x.or(y);
        let mut node = spare.unwrap_or_else(|| Box::new(ListNode::new(0)));
        node.val = total % 10;
        // Dodaje se na početak, pa zbir odmah izlazi pravim redom.
        node.next = sum;
        sum = Some(node);
    }
    sum
}
