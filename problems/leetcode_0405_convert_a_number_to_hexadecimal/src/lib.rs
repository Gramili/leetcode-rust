//! LeetCode 405: Convert a Number to Hexadecimal.
//! https://leetcode.com/problems/convert-a-number-to-hexadecimal/
//!
//! Zapiši 32-bitni ceo broj heksadecimalno, malim slovima i bez vodećih
//! nula. Negativan broj se piše u komplementu dvojke. Gotova funkcija
//! biblioteke koja to radi nije dozvoljena.

pub mod byte_table;
pub mod divide;
pub mod four_bits;

pub type Solution = fn(i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("divide", divide::to_hex),
    ("four_bits", four_bits::to_hex),
    ("byte_table", byte_table::to_hex),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(26, "1a");
        check(-1, "ffffffff");
    }

    #[test]
    fn borders() {
        check(0, "0");
        check(9, "9");
        check(10, "a");
        check(15, "f");
        check(16, "10");
        check(256, "100"); // nule u sredini i na kraju ostaju
        check(-256, "ffffff00");
        check(-2, "fffffffe");
        check(i32::MAX, "7fffffff");
        check(i32::MIN, "80000000");
    }

    /// Svaka granica broja cifara, sa obe strane, i negativno od toga.
    #[test]
    fn every_length() {
        for bit in 0..32 {
            let power = 1_i32 << bit;
            for num in [power, power.wrapping_sub(1), power.wrapping_add(1)] {
                for num in [num, num.wrapping_neg()] {
                    check(num, &format!("{num:x}"));
                }
            }
        }
    }

    #[test]
    fn small_and_random() {
        for num in -70_000..=70_000 {
            check(num, &format!("{num:x}"));
        }
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            // razne dužine: gornji bitovi se odseku slučajan broj puta
            let num = (state as u32 >> (state >> 40 & 31)) as i32;
            check(num, &format!("{num:x}"));
        }
    }
}
