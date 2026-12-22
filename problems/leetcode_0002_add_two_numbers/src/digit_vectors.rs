//! Prepiši cifre u nizove, saberi nizove, pa od zbira napravi listu.
//! Vreme O(m + n), dodatna memorija O(m + n).

use leetcode_types::ListNode;

pub fn add_two_numbers(
    l1: Option<Box<ListNode>>,
    l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Pomoćna funkcija: prolazi listu i prepisuje cifre u niz.
    fn digits(mut list: Option<Box<ListNode>>) -> Vec<i32> {
        let mut out = Vec::new();
        // Svaki korak preuzima čvor, uzme cifru i pređe na sledeći.
        while let Some(node) = list {
            out.push(node.val);
            list = node.next;
        }
        out
    }

    let a = digits(l1);
    let b = digits(l2);

    // Sabiranje kao na papiru, od cifre jedinica (indeks 0) naviše.
    let len = a.len().max(b.len());
    let mut result = Vec::with_capacity(len + 1);
    let mut carry = 0;
    for i in 0..len {
        // Kraći broj na mestima koja nema dobija nulu.
        let x = a.get(i).copied().unwrap_or(0);
        let y = b.get(i).copied().unwrap_or(0);
        let sum = x + y + carry;
        result.push(sum % 10);
        carry = sum / 10;
    }
    // Preostali prenos je nova, najviša cifra: 5 + 5 = 10.
    if carry > 0 {
        result.push(carry);
    }

    // Lista se najlakše pravi od kraja: novi čvor pokazuje na dotadašnju
    // listu i postaje njen početak.
    let mut head = None;
    for &digit in result.iter().rev() {
        let mut node = Box::new(ListNode::new(digit));
        node.next = head;
        head = Some(node);
    }
    head
}
