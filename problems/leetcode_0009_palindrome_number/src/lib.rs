//! LeetCode 9: Palindrome Number.
//! https://leetcode.com/problems/palindrome-number/
//!
//! Dat je ceo broj `x`. Vrati `true` ako se njegov decimalni zapis isto
//! čita sleva nadesno i zdesna nalevo.

pub mod reverse_all;
pub mod reverse_half;
pub mod string_compare;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("string_compare", string_compare::is_palindrome),
    ("reverse_all", reverse_all::is_palindrome),
    ("reverse_half", reverse_half::is_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(x: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(x), expected, "{name}: x={x}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(121, true);
        check(-121, false);
        check(10, false);
    }

    #[test]
    fn zero_is_palindrome_but_trailing_zero_is_not() {
        check(0, true);
        check(100, false);
        check(1_000_000_000, false);
        check(-10, false);
    }

    #[test]
    fn even_and_odd_number_of_digits() {
        check(7, true);
        check(11, true);
        check(1_234_321, true);
        check(123_321, true);
        check(1_234_421, false);
        check(1_000_021, false);
    }

    #[test]
    fn limits() {
        check(i32::MAX, false);
        check(i32::MIN, false);
        check(2_147_447_412, true); // najveći palindrom koji staje u i32
        check(1_999_999_999, false); // obrnut broj ne staje u i32
    }

    /// Poređenje sa najjednostavnijom definicijom, preko teksta.
    #[test]
    fn all_small_numbers() {
        for x in -2_000..=200_000_i32 {
            let text = x.to_string();
            check(x, text.chars().rev().collect::<String>() == text);
        }
    }

    /// Svi palindromi sa 9 i 10 cifara, i svaki sa jednom promenjenom cifrom.
    #[test]
    fn every_long_palindrome() {
        for left in 10_000..=99_999_i64 {
            let mirrored: i64 = left
                .to_string()
                .chars()
                .rev()
                .collect::<String>()
                .parse()
                .unwrap();
            for x in [left * 100_000 + mirrored, left / 10 * 100_000 + mirrored] {
                if let Ok(x) = i32::try_from(x) {
                    check(x, true);
                    check(if x % 100 >= 10 { x - 10 } else { x + 10 }, false);
                }
            }
        }
    }
}
