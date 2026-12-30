//! LeetCode 400: Nth Digit.
//! https://leetcode.com/problems/nth-digit/
//!
//! Brojevi 1, 2, 3... se pišu jedan za drugim, bez razmaka. Vrati n-tu
//! cifru, brojeći od 1. n je od 1 do 2^31 - 1.

pub mod binary_search;
pub mod digit_groups;
pub mod write_digits;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("write_digits", write_digits::find_nth_digit),
    ("digit_groups", digit_groups::find_nth_digit),
    ("binary_search", binary_search::find_nth_digit),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, 3);
        check(11, 0);
    }

    /// Prvih pola miliona cifara, stvarno napisanih kao tekst.
    #[test]
    fn against_real_text() {
        let mut text = String::new();
        let mut number = 1;
        while text.len() < 500_000 {
            text += &number.to_string();
            number += 1;
        }
        for (i, digit) in text.bytes().take(500_000).enumerate() {
            let want = i32::from(digit - b'0');
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(i as i32 + 1), want, "{name}: {}", i + 1);
            }
            // Pisanje redom je sporo, pa se proverava početak i uzorak.
            if i < 12_000 || i % 997 == 0 {
                assert_eq!(SOLUTIONS[0].1(i as i32 + 1), want, "{}", i + 1);
            }
        }
    }

    /// Poslednja cifra svake grupe je devetka, a prva u sledećoj jedinica,
    /// posle nje nula.
    #[test]
    fn group_edges() {
        let mut end = 0_i64;
        for length in 1..=8_u32 {
            end += 9 * 10_i64.pow(length - 1) * i64::from(length);
            let last = end as i32;
            assert_eq!(i64::from(last), end);
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(last), 9, "{name}: {last}");
                assert_eq!(solve(last + 1), 1, "{name}: {last}");
                assert_eq!(solve(last + 2), 0, "{name}: {last}");
            }
        }
        // Grupe do osam cifara, dakle granica za devet.
        assert_eq!(end, 788_888_889);
        for (n, digit) in [(9, 9), (10, 1), (11, 0), (189, 9), (190, 1), (191, 0)] {
            check(n, digit);
        }
    }

    /// 2.147.483.647 - 788.888.889 = 1.358.594.758, a to je 150.954.973
    /// cela broja po devet cifara i još jedna: prva cifra od 250.954.973.
    #[test]
    fn largest() {
        let left = i64::from(i32::MAX) - 788_888_889 - 1;
        assert_eq!((left / 9, left % 9), (150_954_973, 0));
        check(i32::MAX, 2);
        // Sledećih osam cifara ne staje u i32, pa se ide unazad.
        for (name, solve) in &SOLUTIONS[1..] {
            for (back, digit) in [2, 2, 7, 9, 4, 5, 9, 0, 5, 2].into_iter().enumerate() {
                assert_eq!(solve(i32::MAX - back as i32), digit, "{name}: {back}");
            }
        }
        // Proizvod za grupu od devet cifara ne staje u 32 bita.
        assert_eq!(900_000_000_i32.checked_mul(9), None);
        assert_eq!(900_000_000_u32.checked_mul(9), None);
    }

    /// Slučajan broj x, i za svaku njegovu cifru mesto izračunato drugim
    /// putem, zbirom po grupama.
    #[test]
    fn random_places() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let x = (1 + (state >> 20) % 238_000_000) >> (state % 20);
            let text = x.max(1).to_string();
            let mut before = 0;
            for length in 1..text.len() as u32 {
                before += 9 * 10_u64.pow(length - 1) * u64::from(length);
            }
            let first = 10_u64.pow(text.len() as u32 - 1);
            before += (x.max(1) - first) * text.len() as u64;
            for (i, digit) in text.bytes().enumerate() {
                let n = (before + i as u64 + 1) as i32;
                for (name, solve) in &SOLUTIONS[1..] {
                    assert_eq!(solve(n), i32::from(digit - b'0'), "{name}: {n}");
                }
            }
        }
    }
}
