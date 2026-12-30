//! LeetCode 415: Add Strings.
//! https://leetcode.com/problems/add-strings/
//!
//! Saberi dva nenegativna cela broja zadata kao tekst, bez biblioteke za
//! velike brojeve i bez pretvaranja celog teksta u broj. Svaki ima od 1 do
//! 10^4 cifara i nema vodećih nula, osim same nule.

pub mod blocks;
pub mod digit_by_digit;
pub mod in_place;

pub type Solution = fn(String, String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("digit_by_digit", digit_by_digit::add_strings),
    ("in_place", in_place::add_strings),
    ("blocks", blocks::add_strings),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Sva rešenja, u oba redosleda.
    fn check(a: &str, b: &str, answer: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a.into(), b.into()), answer, "{name}: {a} + {b}");
            assert_eq!(solve(b.into(), a.into()), answer, "{name}: {b} + {a}");
        }
    }

    /// Slučajan broj; `nines` je koliko od deset cifara su devetke.
    fn number(next: &mut impl FnMut() -> u64, length: usize, nines: u64) -> String {
        (0..length)
            .map(|i| {
                let digit = if next() % 10 < nines { 9 } else { next() % 10 };
                let digit = if i == 0 { digit.max(1) } else { digit };
                char::from(b'0' + digit as u8)
            })
            .collect()
    }

    fn generator() -> impl FnMut() -> u64 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state >> 20
        }
    }

    #[test]
    fn leetcode_examples() {
        check("11", "123", "134");
        check("456", "77", "533");
        check("0", "0", "0");
    }

    #[test]
    fn all_small_pairs() {
        for a in 0..250_u32 {
            for b in 0..250 {
                check(&a.to_string(), &b.to_string(), &(a + b).to_string());
            }
        }
    }

    /// Prenos ide kroz ceo broj i napravi novu cifru.
    #[test]
    fn carry_through_everything() {
        for n in 1..=40 {
            let nines = "9".repeat(n);
            check(&nines, "1", &format!("1{}", "0".repeat(n)));
            check(&nines, &nines, &format!("1{}8", "9".repeat(n - 1)));
            check(&nines, "0", &nines);
            // jedinica ispred devetki: prenos stane na njoj
            check(&format!("1{nines}"), "1", &format!("2{}", "0".repeat(n)));
        }
    }

    #[test]
    fn random_that_fit_u128() {
        let mut next = generator();
        for round in 0..30_000 {
            let nines = [0, 5, 9][round % 3];
            let (n, m) = (1 + next() as usize % 37, 1 + next() as usize % 37);
            let a = number(&mut next, n, nines);
            let b = number(&mut next, m, nines);
            let sum = a.parse::<u128>().unwrap() + b.parse::<u128>().unwrap();
            check(&a, &b, &sum.to_string());
        }
    }

    /// Najduži brojevi. Uzor sabira po 18 cifara kao brojeve.
    #[test]
    fn longest() {
        let expected = |a: &str, b: &str| {
            let read = |s: &str| -> Vec<u64> {
                s.as_bytes()
                    .rchunks(18)
                    .map(|p| std::str::from_utf8(p).unwrap().parse().unwrap())
                    .collect()
            };
            let (a, b) = (read(a), read(b));
            let (mut carry, mut out) = (0, String::new());
            for i in 0..a.len().max(b.len()) {
                let sum = a.get(i).unwrap_or(&0) + b.get(i).unwrap_or(&0) + carry;
                carry = sum / 10_u64.pow(18);
                out = format!("{:018}{out}", sum % 10_u64.pow(18));
            }
            format!("{carry}{out}").trim_start_matches('0').to_string()
        };
        let mut next = generator();
        for (n, m, nines) in [
            (10_000, 10_000, 0),
            (10_000, 9_993, 9),
            (10_000, 1_001, 5),
            (9_999, 1, 10),
        ] {
            let a = number(&mut next, n, nines);
            let b = number(&mut next, m, nines);
            check(&a, &b, &expected(&a, &b));
        }
    }
}
