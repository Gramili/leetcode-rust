//! LeetCode 369: Plus One Linked List.
//! https://leetcode.com/problems/plus-one-linked-list/
//!
//! Broj je zapisan kao povezana lista cifara, od najviše ka najnižoj. Dodaj mu
//! jedan i vrati listu cifara zbira. Lista ima od 1 do 100 čvorova, a vodećih
//! nula nema, osim kad je sam broj nula.

pub mod last_not_nine;
pub mod recursive;
pub mod reverse_twice;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("reverse_twice", reverse_twice::plus_one),
    ("recursive", recursive::plus_one),
    ("last_not_nine", last_not_nine::plus_one),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(digits: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let answer = list_to_vec(&solve(list_from(digits)));
            assert_eq!(answer, expected, "{name}: {digits:?}");
        }
    }

    fn digits_of(mut x: u64) -> Vec<i32> {
        let mut out = vec![(x % 10) as i32];
        while x > 9 {
            x /= 10;
            out.insert(0, (x % 10) as i32);
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[1, 2, 4]);
        check(&[0], &[1]);
    }

    #[test]
    fn nines() {
        check(&[9], &[1, 0]);
        check(&[9, 9, 9], &[1, 0, 0, 0]);
        check(&[1, 2, 9, 9], &[1, 3, 0, 0]);
        // devetke koje nisu na kraju ostaju
        check(&[9, 9, 8], &[9, 9, 9]);
        check(&[2, 9, 4, 9], &[2, 9, 5, 0]);
        check(&[9, 0, 9], &[9, 1, 0]);
    }

    /// Uzor je običan broj.
    #[test]
    fn every_number_to_20_000() {
        for x in 0..20_000 {
            check(&digits_of(x), &digits_of(x + 1));
        }
    }

    #[test]
    fn largest_allowed() {
        let mut expected = vec![0; 101];
        expected[0] = 1;
        check(&[9; 100], &expected);
        // 1, pa 98 devetki, pa 5: devetke ostaju
        let mut digits = vec![9; 100];
        (digits[0], digits[99]) = (1, 5);
        expected = digits.clone();
        expected[99] = 6;
        check(&digits, &expected);
    }

    /// Duži brojevi, sa mnogo devetki; uzor je račun nad nizom.
    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..10_000 {
            let n = 1 + below(100);
            let mut digits: Vec<i32> = (0..n).map(|_| [9, below(10) as i32][below(2)]).collect();
            digits[0] = digits[0].max(1);
            for tail in digits.iter_mut().rev().take(below(8)) {
                *tail = 9;
            }
            let mut expected = digits.clone();
            let mut at = n;
            while at > 0 && expected[at - 1] == 9 {
                expected[at - 1] = 0;
                at -= 1;
            }
            match at {
                0 => expected.insert(0, 1),
                _ => expected[at - 1] += 1,
            }
            check(&digits, &expected);
        }
    }

    /// Petlje ne troše stack: milion cifara. Rezultat se oslobađa u petlji,
    /// jer je obično oslobađanje liste rekurzivno.
    #[test]
    fn far_longer_than_allowed() {
        for solve in [reverse_twice::plus_one, last_not_nine::plus_one] {
            let mut rest = solve(list_from(&vec![9; 1_000_000]));
            let mut digits = Vec::new();
            while let Some(mut node) = rest {
                rest = node.next.take();
                digits.push(node.val);
            }
            assert_eq!((digits.len(), digits[0]), (1_000_001, 1));
            assert!(digits[1..].iter().all(|&digit| digit == 0));
        }
    }
}
