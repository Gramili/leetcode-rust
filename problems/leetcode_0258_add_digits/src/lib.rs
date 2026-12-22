//! LeetCode 258: Add Digits.
//! https://leetcode.com/problems/add-digits/
//!
//! Sabiraj cifre broja dok ne ostane jedna cifra, i vrati nju. Broj je od 0
//! do 2^31 - 1. Dodatno pitanje: može li bez petlje, u O(1)?

pub mod formula;
pub mod one_pass;
pub mod simulation;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("simulation", simulation::add_digits),
    ("one_pass", one_pass::add_digits),
    ("formula", formula::add_digits),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    /// Nezavisan uzor: cifre iz teksta, sve dok tekst ima više od jedne.
    fn expected(num: i32) -> i32 {
        let mut text = num.to_string();
        while text.len() > 1 {
            let sum: u32 = text.chars().filter_map(|c| c.to_digit(10)).sum();
            text = sum.to_string();
        }
        text.parse().unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check(38, 2);
        check(0, 0);
    }

    #[test]
    fn nines_and_borders() {
        check(9, 9);
        check(10, 1);
        check(18, 9);
        check(19, 1);
        check(99, 9);
        check(999_999_999, 9);
        check(1_000_000_000, 1);
        check(5_978, 2);
        // najveći zbir cifara do granice je 82, i traži tri kruga
        check(1_999_999_999, 1);
        check(i32::MAX, 1);
        check(i32::MAX - 1, 9);
    }

    #[test]
    fn every_small_number() {
        for num in 0..=100_000 {
            check(num, expected(num));
        }
    }

    #[test]
    fn random_and_last_numbers() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for i in 0..100_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let num = (state >> 33) as i32;
            check(num, expected(num));
            check(i32::MAX - i, expected(i32::MAX - i));
        }
    }
}
