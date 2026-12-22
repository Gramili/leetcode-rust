//! LeetCode 191: Number of 1 Bits.
//! https://leetcode.com/problems/number-of-1-bits/
//!
//! Koliko jedinica ima binarni zapis broja (Hamingova težina).

pub mod bit_by_bit;
pub mod byte_table;
pub mod clear_lowest;
pub mod parallel_sums;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("bit_by_bit", bit_by_bit::hamming_weight),
    ("clear_lowest", clear_lowest::hamming_weight),
    ("byte_table", byte_table::hamming_weight),
    ("parallel_sums", parallel_sums::hamming_weight),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Poredi sa brojem jedinica u tekstu i sa metodom iz biblioteke.
    fn check(bits: u32) {
        let expected = format!("{bits:b}").matches('1').count() as i32;
        assert_eq!(bits.count_ones() as i32, expected);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(bits as i32), expected, "{name}: {bits:032b}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(11), 3, "{name}");
            assert_eq!(solve(128), 1, "{name}");
            assert_eq!(solve(2_147_483_645), 30, "{name}");
        }
    }

    /// Zadatak daje brojeve od 1 do 2^31 - 1, a ovde prolaze i nula i
    /// negativni: najviši bit je kod `i32` znak.
    #[test]
    fn borders() {
        for bits in [0, 1, 0x7FFF_FFFF, 0x8000_0000, 0xFFFF_FFFE, u32::MAX] {
            check(bits);
        }
    }

    #[test]
    fn every_single_place() {
        for k in 0..32 {
            check(1 << k);
            check(!(1 << k));
            // k + 1 uzastopnih jedinica: brojači se pune do kraja
            check(u32::MAX >> k);
            check(u32::MAX << k);
        }
    }

    /// Svaki obrazac u donjoj i u gornjoj polovini.
    #[test]
    fn every_half() {
        for half in 0..=0xFFFF_u32 {
            for bits in [half, half << 16, half << 16 | half] {
                let expected = bits.count_ones() as i32;
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(bits as i32), expected, "{name}: {bits:032b}");
                }
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..50_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            check((state >> 16) as u32);
        }
    }
}
