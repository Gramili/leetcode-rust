//! Dva steka: cifre se prepišu, pa skidaju od poslednje.
//! Vreme O(m + n), dodatna memorija O(m + n).

use leetcode_types::ListNode;

pub fn add_two_numbers(
    l1: Option<Box<ListNode>>,
    l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    fn digits(mut list: Option<Box<ListNode>>) -> Vec<i32> {
        let mut stack = Vec::new();
        // Čvor se oslobodi na kraju svakog kruga, jedan po jedan.
        while let Some(node) = list {
            stack.push(node.val);
            list = node.next;
        }
        stack
    }

    let (mut a, mut b) = (digits(l1), digits(l2));
    let (mut sum, mut carry) = (None, 0);
    while !a.is_empty() || !b.is_empty() || carry > 0 {
        // Na vrhu steka je najniža cifra; prazan stek daje nulu.
        let total = a.pop().unwrap_or(0) + b.pop().unwrap_or(0) + carry;
        carry = total / 10;
        // Svaka sledeća cifra je viša, pa dolazi ispred dosadašnjih.
        sum = Some(Box::new(ListNode {
            val: total % 10,
            next: sum,
        }));
    }
    sum
}
