//! LeetCode 168: Excel Sheet Column Title.
//! https://leetcode.com/problems/excel-sheet-column-title/
//!
//! Dat je redni broj kolone u tabeli, od 1 do 2^31 - 1. Vrati njen naziv:
//! 1 je A, 26 je Z, 27 je AA, 28 je AB, 702 je ZZ, 703 je AAA.

pub mod count_up;
pub mod length_first;
pub mod subtract_one;

pub type Solver = fn(i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("count_up", count_up::convert_to_title),
    ("length_first", length_first::convert_to_title),
    ("subtract_one", subtract_one::convert_to_title),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Brojanje je sporo za velike brojeve, pa ga proverava samo `every_up_to`.
    fn check(n: i32, expected: &str) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
        if n <= 20_000 {
            assert_eq!(count_up::convert_to_title(n), expected, "count_up: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(1, "A");
        check(28, "AB");
        check(701, "ZY");
    }

    #[test]
    fn group_borders() {
        check(26, "Z");
        check(27, "AA");
        check(52, "AZ");
        check(53, "BA");
        check(702, "ZZ");
        check(703, "AAA");
        check(18_278, "ZZZ");
        check(18_279, "AAAA");
    }

    #[test]
    fn largest_input() {
        check(i32::MAX, "FXSHRXW");
        check(i32::MAX - 1, "FXSHRXV");
    }

    /// Naziv se vraća u broj kao u zadatku 171; za svaki broj do 5.000
    /// rešenja se slažu i sa tim i sa brojanjem.
    #[test]
    fn every_up_to() {
        let value = |t: &str| t.bytes().fold(0, |n, b| n * 26 + i32::from(b - b'A' + 1));
        for n in 1..=5_000 {
            let title = subtract_one::convert_to_title(n);
            assert_eq!(value(&title), n, "{title}");
            check(n, &title);
        }
    }

    #[test]
    fn random_large() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let value = |t: &str| {
            t.bytes()
                .fold(0_i64, |n, b| n * 26 + i64::from(b - b'A' + 1))
        };
        for _ in 0..10_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state % i32::MAX as u64) as i32 + 1;
            let title = length_first::convert_to_title(n);
            assert_eq!(value(&title), i64::from(n));
            assert_eq!(subtract_one::convert_to_title(n), title);
        }
    }
}
