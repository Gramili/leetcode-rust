//! LeetCode 190: Reverse Bits.
//! https://leetcode.com/problems/reverse-bits/
//!
//! Obrni redosled 32 bita broja: bit sa mesta k prelazi na mesto 31 - k.

pub mod bit_by_bit;
pub mod byte_table;
pub mod swap_blocks;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("bit_by_bit", bit_by_bit::reverse_bits),
    ("byte_table", byte_table::reverse_bits),
    ("swap_blocks", swap_blocks::reverse_bits),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Poredi sa obrnutim tekstom od 32 cifre i sa metodom iz biblioteke.
    fn check(bits: u32) {
        let text: String = format!("{bits:032b}").chars().rev().collect();
        let expected = u32::from_str_radix(&text, 2).unwrap();
        assert_eq!(bits.reverse_bits(), expected);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(bits as i32) as u32, expected, "{name}: {bits:032b}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(43_261_596), 964_176_192, "{name}");
            assert_eq!(solve(2_147_483_644), 1_073_741_822, "{name}");
        }
    }

    /// Zadatak dozvoljava parne brojeve od 0 do 2^31 - 2, a ovde prolaze i
    /// ostali: najviši bit je kod `i32` znak.
    #[test]
    fn borders() {
        for bits in [0, 1, 2, 0x7FFF_FFFE, 0x7FFF_FFFF, 0x8000_0000, u32::MAX] {
            check(bits);
        }
    }

    /// Po jedna jedinica i po jedna nula na svakom mestu: pogrešna maska
    /// bar jednu od njih odnese na pogrešno mesto.
    #[test]
    fn every_single_place() {
        for k in 0..32 {
            check(1 << k);
            check(!(1 << k));
        }
    }

    #[test]
    fn random_and_back() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..50_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let bits = (state >> 16) as u32;
            check(bits);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(solve(bits as i32)), bits as i32, "{name}");
            }
        }
    }
}
