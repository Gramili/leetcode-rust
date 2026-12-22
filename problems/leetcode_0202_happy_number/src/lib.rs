//! LeetCode 202: Happy Number.
//! https://leetcode.com/problems/happy-number/
//!
//! Broj se zamenjuje zbirom kvadrata svojih cifara. Da li tako stiže do 1?

pub mod floyd;
pub mod known_cycle;
pub mod seen_set;
pub mod small_table;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("seen_set", seen_set::is_happy),
    ("floyd", floyd::is_happy),
    ("known_cycle", known_cycle::is_happy),
    ("small_table", small_table::is_happy),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Korak preko teksta, nezavisno od rešenja.
    fn step(n: u64) -> u64 {
        let digits = n.to_string();
        digits.bytes().map(|b| u64::from(b - b'0').pow(2)).sum()
    }

    /// Uzor: hiljadu koraka, što je više nego što različitih vrednosti ima.
    fn reference(n: i32) -> bool {
        (0..1000).fold(n as u64, |x, _| step(x)) == 1
    }

    fn check(n: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(19, true);
        check(2, false);
    }

    /// Jedinica je već odgovor, a ciklus sadrži i svoje članove kao ulaz.
    #[test]
    fn first_numbers() {
        check(1, true);
        check(7, true);
        for n in [4, 16, 37, 58, 89, 145, 42, 20] {
            check(n, false);
        }
    }

    /// Nule ništa ne dodaju, a redosled cifara nije važan.
    #[test]
    fn zeros_and_order() {
        check(10, true);
        check(1_000_000_000, true);
        check(1_000_000_009, reference(19));
        check(91, true);
    }

    #[test]
    fn largest_numbers() {
        // 2^31 - 1 -> 260 -> 40 -> 16, a to je već krug
        check(i32::MAX, false);
        // najveći zbir za i32, 730
        check(1_999_999_999, false);
        check(1_888_888_888, reference(1_888_888_888));
    }

    #[test]
    fn every_small_number() {
        for n in 1..20_000 {
            check(n, reference(n));
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..5_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state >> 33) as i32;
            check(n, reference(n));
        }
    }

    /// Tvrdnje sa stranice: zbir za deset cifara je najviše 810, za i32
    /// najviše 730, a broj od sto naviše uvek padne.
    #[test]
    fn bounds_from_the_page() {
        assert_eq!(step(9_999_999_999), 810);
        assert_eq!(step(1_999_999_999), 730);
        // preko 1.999.999.999 druga cifra je najviše 1: 4 + 1 + 8 · 81
        assert_eq!(step(2_199_999_999), 653);
        for n in 100..2_000_000 {
            assert!(step(n) < n, "{n}");
        }
        assert_eq!((1..100).filter(|&n| step(n) >= n).max(), Some(99));
    }

    /// Svaki broj do 99 stiže do 1 ili do 4, pa tako i svaki drugi.
    #[test]
    fn only_two_endings() {
        for start in 1..=99 {
            let mut n = start;
            let steps = (0..100).take_while(|_| {
                let go = n != 1 && n != 4;
                if go {
                    n = step(n);
                }
                go
            });
            assert!(steps.count() < 100, "{start}");
        }
    }
}
