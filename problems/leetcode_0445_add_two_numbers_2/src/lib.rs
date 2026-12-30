//! LeetCode 445: Add Two Numbers II.
//! https://leetcode.com/problems/add-two-numbers-ii/
//!
//! Dva broja su zapisana kao povezane liste cifara, od najviše ka najnižoj.
//! Vrati njihov zbir u istom obliku. Svaka lista ima od 1 do 100 čvorova, a
//! vodećih nula nema, osim kad je sam broj nula. Dodatno pitanje: može li
//! bez obrtanja lista?

pub mod look_ahead;
pub mod recursive;
pub mod reverse;
pub mod two_stacks;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("two_stacks", two_stacks::add_two_numbers),
    ("recursive", recursive::add_two_numbers),
    ("reverse", reverse::add_two_numbers),
    ("look_ahead", look_ahead::add_two_numbers),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    fn check(a: &[i32], b: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            for (x, y) in [(a, b), (b, a)] {
                let answer = list_to_vec(&solve(list_from(x), list_from(y)));
                assert_eq!(answer, expected, "{name}: {x:?} + {y:?}");
            }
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
        check(&[7, 2, 4, 3], &[5, 6, 4], &[7, 8, 0, 7]);
        check(&[2, 4, 3], &[5, 6, 4], &[8, 0, 7]);
        check(&[0], &[0], &[0]);
    }

    #[test]
    fn carries_and_zeros() {
        check(&[5], &[5], &[1, 0]);
        check(&[9, 9, 9], &[1], &[1, 0, 0, 0]);
        check(&[1, 0, 0, 0], &[0], &[1, 0, 0, 0]);
        // zbirovi 9 bez prenosa ostaju devetke, i na kraju broja
        check(&[4, 5, 4], &[5, 4, 5], &[9, 9, 9]);
        // isti, ali ih jedinica na kraju sve prevede u nule
        check(&[4, 5, 4, 5], &[5, 4, 5, 5], &[1, 0, 0, 0, 0]);
        // devetka u delu bez para, i prenos koji stane u sredini
        check(&[1, 9, 9, 2], &[8], &[2, 0, 0, 0]);
        check(&[1, 9, 2, 9, 9], &[1], &[1, 9, 3, 0, 0]);
    }

    /// Uzor je običan broj.
    #[test]
    fn every_pair_to_400() {
        for a in 0..400 {
            for b in 0..=a {
                check(&digits_of(a), &digits_of(b), &digits_of(a + b));
            }
        }
    }

    #[test]
    fn largest_allowed() {
        let nines = vec![9; 100];
        let mut expected = vec![0; 101];
        expected[0] = 1;
        check(&nines, &[1], &expected);
        expected[1..100].fill(9);
        expected[100] = 8;
        check(&nines, &nines, &expected);
    }

    /// Duži brojevi, sa mnogo zbirova 9; uzor je sabiranje nad nizom.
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
            let (m, n) = (1 + below(100), 1 + below(100));
            let mut a: Vec<i32> = (0..m).map(|_| below(10) as i32).collect();
            let mut b: Vec<i32> = (0..n).map(|_| below(10) as i32).collect();
            for (x, y) in a.iter().rev().zip(b.iter_mut().rev()) {
                if below(3) > 0 {
                    *y = 9 - x;
                }
            }
            a[0] = a[0].max(1);
            b[0] = b[0].max(1);

            let mut expected = Vec::new();
            let mut carry = 0;
            for i in 0..m.max(n) {
                let at = |v: &[i32]| if i < v.len() { v[v.len() - 1 - i] } else { 0 };
                let total = at(&a) + at(&b) + carry;
                expected.push(total % 10);
                carry = total / 10;
            }
            if carry > 0 {
                expected.push(carry);
            }
            expected.reverse();
            check(&a, &b, &expected);
        }
    }

    /// Petlje ne troše stack, a čvorovi ulaza se oslobađaju jedan po jedan:
    /// 500.000 cifara. Rekurzija bi ovde oborila program. Rezultat se
    /// oslobađa u petlji, jer je obično oslobađanje liste rekurzivno.
    #[test]
    fn far_longer_than_allowed() {
        for (name, solve) in SOLUTIONS {
            if name == "recursive" {
                continue;
            }
            let long = || list_from(&vec![9; 500_000]);
            for (a, b) in [(long(), long()), (long(), list_from(&[1]))] {
                let mut rest = solve(a, b);
                let mut count = 0;
                while let Some(mut node) = rest {
                    rest = node.next.take();
                    count += 1;
                }
                assert_eq!(count, 500_001, "{name}");
            }
        }
    }
}
