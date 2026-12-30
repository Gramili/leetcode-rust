//! Bez obrtanja i bez steka: pre upisa se pogleda preko zbirova koji su 9.
//! Vreme O(m + n), dodatna memorija O(1).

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

    let (mut m, mut n) = (length(&l1), length(&l2));
    if m < n {
        (l1, l2) = (l2, l1);
        (m, n) = (n, m);
    }
    // Toliko prvih cifara dužeg broja nema para u kraćem.
    let mut gap = m - n;

    // Nula ispred broja prima prenos iz najviše cifre.
    let mut front = ListNode { val: 0, next: l1 };
    // Cifra koja je upisana, ali još može da poraste za jedan.
    let mut keep = &mut front;
    loop {
        // Zbir 9 ne zna sam da li će preći: zavisi od onoga iza njega.
        let (mut nines, mut sum) = (0, 9);
        let mut ahead = keep.next.as_deref();
        while let Some(node) = ahead {
            sum = node.val;
            if gap > 0 {
                gap -= 1;
            } else if let Some(other) = l2.take() {
                sum += other.val;
                l2 = other.next;
            }
            if sum != 9 {
                break;
            }
            nines += 1;
            ahead = node.next.as_deref();
        }

        // Zbir koji nije 9 odlučuje i za sebe i za sve devetke pre sebe.
        let carry = sum / 10;
        keep.val += carry;
        for _ in 0..nines {
            keep = keep.next.as_deref_mut().unwrap();
            keep.val = if carry == 1 { 0 } else { 9 };
        }
        let Some(next) = keep.next.as_deref_mut() else {
            break;
        };
        keep = next;
        keep.val = sum - 10 * carry;
    }

    if front.val == 1 {
        return Some(Box::new(front));
    }
    front.next
}
