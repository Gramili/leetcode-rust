//! LeetCode 2: Add Two Numbers. https://leetcode.com/problems/add-two-numbers/
//!
//! Dva nenegativna broja su zapisana kao povezane liste cifara, od cifre
//! jedinica naviše. Vrati njihov zbir u istom obliku.

pub mod digit_vectors;
pub mod in_place;
pub mod new_list;
pub mod recursive;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List, List) -> List;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("digit_vectors", digit_vectors::add_two_numbers),
    ("recursive", recursive::add_two_numbers),
    ("new_list", new_list::add_two_numbers),
    ("in_place", in_place::add_two_numbers),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{list_from, list_to_vec};

    /// Proverava oba redosleda sabiraka, jer rešenja ne tretiraju liste isto.
    fn check(a: &[i32], b: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            for (x, y) in [(a, b), (b, a)] {
                let got = solve(list_from(x), list_from(y));
                assert_eq!(list_to_vec(&got), expected, "{name}: {x:?} + {y:?}");
            }
        }
    }

    fn digits(mut n: u128) -> Vec<i32> {
        let mut out = vec![(n % 10) as i32];
        while n >= 10 {
            n /= 10;
            out.push((n % 10) as i32);
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 4, 3], &[5, 6, 4], &[7, 0, 8]);
        check(&[0], &[0], &[0]);
        check(
            &[9, 9, 9, 9, 9, 9, 9],
            &[9, 9, 9, 9],
            &[8, 9, 9, 9, 0, 0, 0, 1],
        );
    }

    #[test]
    fn different_lengths_and_final_carry() {
        check(&[2, 4, 9], &[5, 6, 4, 9], &[7, 0, 4, 0, 1]);
        check(&[5], &[5], &[0, 1]);
        check(&[0], &[7, 3], &[7, 3]);
    }

    /// 100 cifara, gornja granica zadatka: ovo ne staje ni u u128.
    #[test]
    fn hundred_digits_with_carry_through_all() {
        let mut expected = vec![0; 100];
        expected.push(1);
        check(&[9; 100], &[1], &expected);
    }

    #[test]
    fn all_small_pairs() {
        for a in 0..130 {
            for b in 0..130 {
                check(&digits(a), &digits(b), &digits(a + b));
            }
        }
    }

    #[test]
    fn large_numbers() {
        let mut state = 7_u128;
        for shift in 0..100 {
            state = state.wrapping_mul(0x2360_ED05_1FC6_5DA4_4385_DF64_9FCC_F645) + 1;
            let (a, b) = (state >> (shift + 2), state.rotate_left(64) >> 3);
            check(&digits(a), &digits(b), &digits(a + b));
        }
    }
}
