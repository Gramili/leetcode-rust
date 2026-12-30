//! LeetCode 479: Largest Palindrome Product.
//! https://leetcode.com/problems/largest-palindrome-product/
//!
//! Među proizvodima dva broja od po n cifara nađi najveći koji je palindrom,
//! i vrati njegov ostatak pri deljenju sa 1337. Broj n je od 1 do 8.

pub mod all_pairs;
pub mod missing_parts;
pub mod palindromes_down;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_pairs", all_pairs::largest_palindrome),
    ("palindromes_down", palindromes_down::largest_palindrome),
    ("missing_parts", missing_parts::largest_palindrome),
];

/// Celi palindromi, pre ostatka, sa svojim činiocima.
pub const FULL: [(i64, i64, i64); 8] = [
    (9, 9, 1),
    (9_009, 99, 91),
    (906_609, 993, 913),
    (99_000_099, 9_999, 9_901),
    (9_966_006_699, 99_979, 99_681),
    (999_000_000_999, 999_999, 999_001),
    (99_956_644_665_999, 9_998_017, 9_997_647),
    (9_999_000_000_009_999, 99_999_999, 99_990_001),
];

#[cfg(test)]
mod tests {
    use super::*;

    const ANSWERS: [i32; 8] = [9, 987, 123, 597, 677, 1218, 877, 475];

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(2), 987, "{name}");
            assert_eq!(solve(1), 9, "{name}");
        }
    }

    #[test]
    fn every_n() {
        for (n, want) in (1..).zip(ANSWERS) {
            assert_eq!(missing_parts::largest_palindrome(n), want, "n = {n}");
            // Spora rešenja u razvojnoj verziji traju predugo za veliko n;
            // sve do 8 ih proverava examples/bench.rs, u brzoj verziji.
            if n <= 6 {
                assert_eq!(palindromes_down::largest_palindrome(n), want, "n = {n}");
            }
            if n <= 3 {
                assert_eq!(all_pairs::largest_palindrome(n), want, "n = {n}");
            }
        }
    }

    fn is_palindrome(number: i64) -> bool {
        let text = number.to_string();
        text.chars().rev().eq(text.chars())
    }

    #[test]
    fn full_palindromes() {
        for ((n, (palindrome, a, b)), answer) in (1..).zip(FULL).zip(ANSWERS) {
            assert_eq!(a * b, palindrome);
            assert_eq!((a.to_string().len(), b.to_string().len()), (n, n));
            assert!(is_palindrome(palindrome));
            assert_eq!(palindrome % 1337, i64::from(answer));
        }
    }

    /// Uzor: svi parovi, prekinuti čim proizvod ne može da pobedi najbolji.
    #[test]
    fn nothing_larger() {
        for (n, (want, _, _)) in (1..=6).zip(FULL) {
            let (end, mut best) = (10_i64.pow(n), 0);
            for a in (end / 10..end).rev() {
                for b in (end / 10..=a).rev() {
                    if a * b <= best {
                        break;
                    }
                    if is_palindrome(a * b) {
                        best = a * b;
                    }
                }
            }
            assert_eq!(best, want, "n = {n}");
        }
    }

    /// Za parno n je (10^n - 1)(10^n - 10^(n/2) + 1) palindrom, pa pretraga
    /// ne prelazi 10^(n/2) koraka.
    #[test]
    fn bound_for_even_n() {
        for n in [2, 4, 6, 8] {
            let (base, half) = (10_i64.pow(n), 10_i64.pow(n / 2));
            let product = (base - 1) * (base - half + 1);
            assert!(is_palindrome(product));
            assert_eq!(product / base, base - half);
        }
    }
}
