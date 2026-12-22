//! LeetCode 234: Palindrome Linked List.
//! https://leetcode.com/problems/palindrome-linked-list/
//!
//! Da li se povezana lista isto čita od početka i od kraja? Čvorova je od 1
//! do 100.000, a vrednosti su od 0 do 9. Dodatno pitanje: može li u O(n)
//! vremena i O(1) memorije?

pub mod recursive;
pub mod reverse_half;
pub mod values_in_array;

use leetcode_types::ListNode;

pub type List = Option<Box<ListNode>>;
pub type Solver = fn(List) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("values_in_array", values_in_array::is_palindrome),
    ("recursive", recursive::is_palindrome),
    ("reverse_half", reverse_half::is_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::list_from;

    fn check(values: &[i32]) {
        // Nezavisno od lista: niz i njegova obrnuta kopija.
        let mut reversed = values.to_vec();
        reversed.reverse();
        let expected = reversed == values;
        for (name, solve) in SOLUTIONS {
            let shown = &values[..values.len().min(12)];
            assert_eq!(solve(list_from(values)), expected, "{name}: {shown:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(list_from(&[1, 2, 2, 1])), "{name}");
            assert!(!solve(list_from(&[1, 2])), "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[0]);
        check(&[7, 7]);
        // Srednji čvor nema par i sme da bude bilo šta.
        check(&[1, 9, 1]);
        check(&[1, 2, 3, 2, 1]);
        // Razlika samo uz sredinu, i samo na krajevima.
        check(&[1, 2, 3, 1]);
        check(&[1, 2, 2, 3]);
        // Isti zbir polovina i isti krajevi, a nije palindrom.
        check(&[1, 2, 3, 3, 2, 2, 1]);
    }

    /// Sve liste do devet čvorova sa vrednostima 0, 1 i 2.
    #[test]
    fn every_short_list() {
        for length in 1..=9 {
            for code in 0..3_i32.pow(length) {
                let values: Vec<i32> = (0..length).map(|i| code / 3_i32.pow(i) % 3).collect();
                check(&values);
            }
        }
    }

    /// Najveća lista iz zadatka, parna i neparna, i po jedna razlika na raznim
    /// mestima. Rekurzija i oslobađanje dugačke liste traže veći stek od onog
    /// koji test dobija.
    #[test]
    fn longest_lists() {
        let work = || {
            for n in [99_999, 100_000] {
                let mut values: Vec<i32> = (0..n).map(|i| (i * 7 % 13) % 10).collect();
                for i in 0..n as usize / 2 {
                    values[n as usize - 1 - i] = values[i];
                }
                check(&values);
                for at in [0, 1, n as usize / 4, n as usize / 2 - 1] {
                    let mut broken = values.clone();
                    broken[at] = (broken[at] + 1) % 10;
                    check(&broken);
                }
            }
        };
        let thread = std::thread::Builder::new().stack_size(256 << 20);
        thread.spawn(work).unwrap().join().unwrap();
    }
}
