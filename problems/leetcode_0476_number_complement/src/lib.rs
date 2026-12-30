//! LeetCode 476: Number Complement.
//! https://leetcode.com/problems/number-complement/
//!
//! U binarnom zapisu broja, bez vodećih nula, svaka nula postane jedinica i
//! svaka jedinica nula. Broj je od 1 do 2^31 - 1. Zadatak 1009 traži isto, a
//! dozvoljava i 0, čiji je zapis jedna nula, pa je rezultat 1.

pub mod bit_by_bit;
pub mod highest_bit;
pub mod smeared_mask;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("bit_by_bit", bit_by_bit::find_complement),
    ("smeared_mask", smeared_mask::find_complement),
    ("highest_bit", highest_bit::find_complement),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    /// Uzor bez operacija nad bitovima: zapis kao tekst, znak po znak.
    fn by_text(num: i32) -> i32 {
        let flipped: String = format!("{num:b}")
            .chars()
            .map(|c| if c == '0' { '1' } else { '0' })
            .collect();
        i32::from_str_radix(&flipped, 2).unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check(5, 2);
        check(1, 0);
    }

    #[test]
    fn borders() {
        check(0, 1); // samo u zadatku 1009
        check(2, 1);
        check(i32::MAX, 0); // 31 jedinica
        check(1 << 30, (1 << 30) - 1);
        check((1 << 30) + 1, (1 << 30) - 2);
        check(0x2AAA_AAAA, 0x1555_5555);
        check(0x5555_5555, 0x2AAA_AAAA);
    }

    #[test]
    fn around_powers_of_two() {
        for k in 0..31 {
            let power = 1_i32 << k;
            for num in [power - 1, power, power.saturating_add(1)] {
                check(num, by_text(num));
            }
        }
    }

    #[test]
    fn every_small_number() {
        for num in 0..100_000 {
            check(num, by_text(num));
        }
    }

    #[test]
    fn random_numbers() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..100_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            // ravnomerno po dužini, da i kratki brojevi budu zastupljeni
            let num = (state >> 33) as i32 >> (state % 31);
            check(num, by_text(num));
            // broj i rezultat zajedno su sve jedinice iste dužine
            let sum = i64::from(num) + i64::from(by_text(num));
            assert_eq!(sum & (sum + 1), 0);
        }
    }

    /// Običan `!` okrene i vodeće nule, pa rezultat bude negativan.
    #[test]
    fn plain_not_is_different() {
        for num in [0, 1, 5, 1 << 30, i32::MAX] {
            assert_eq!(!num, -num - 1);
            assert_ne!(!num, by_text(num));
        }
    }
}
