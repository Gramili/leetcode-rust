//! LeetCode 75: Sort Colors.
//! https://leetcode.com/problems/sort-colors/
//!
//! Niz sadrži samo 0, 1 i 2 (crvena, bela, plava). Uredi ga u mestu, bez
//! ugrađenog sortiranja.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod counting;
pub mod dutch_flag;
pub mod neighbours;
pub mod three_borders;

pub type Solver = fn(&mut Vec<i32>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("neighbours", neighbours::sort_colors),
    ("dutch_flag", dutch_flag::sort_colors),
    ("three_borders", three_borders::sort_colors),
    ("counting", counting::sort_colors),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32]) {
        let mut expected = nums.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut copy = nums.to_vec();
            solve(&mut copy);
            assert_eq!(copy, expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 0, 2, 1, 1, 0]);
        check(&[2, 0, 1]);
    }

    #[test]
    fn missing_colors() {
        check(&[0]);
        check(&[2, 2, 2]);
        check(&[1, 0, 1, 0]);
        check(&[2, 0]);
        check(&[2, 1]);
    }

    /// Svi nizovi do dužine 9, dakle svaki mogući raspored.
    #[test]
    fn every_short_array() {
        for n in 0..=9 {
            for code in 0..3_usize.pow(n) {
                let digits = (0..n).map(|i| (code / 3_usize.pow(i) % 3) as i32);
                check(&digits.collect::<Vec<_>>());
            }
        }
    }

    #[test]
    fn longest_arrays() {
        let mut seed = 3_u64;
        let mut random = move || {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % 3) as i32
        };
        for _ in 0..200 {
            check(&(0..300).map(|_| random()).collect::<Vec<_>>());
        }
        check(&(0..300).map(|i| 2 - i / 100).collect::<Vec<_>>());
    }
}
