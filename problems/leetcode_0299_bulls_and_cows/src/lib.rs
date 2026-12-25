//! LeetCode 299: Bulls and Cows.
//! https://leetcode.com/problems/bulls-and-cows/
//!
//! Tajni broj i pokušaj imaju jednako cifara. Bik je prava cifra na pravom
//! mestu, a krava prava cifra na pogrešnom mestu; svaka cifra se troši samo
//! jednom. Vrati "xAyB". Cifara ima od 1 do 1000, i sme da počne nulom.

pub mod balance;
pub mod crossing_out;
pub mod two_tables;

pub type Solution = fn(String, String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("crossing_out", crossing_out::get_hint),
    ("two_tables", two_tables::get_hint),
    ("balance", balance::get_hint),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(secret: &str, guess: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let got = solve(secret.to_string(), guess.to_string());
            assert_eq!(got, expected, "{name}: {secret:?} {guess:?}");
        }
    }

    /// Uzor: ostatak bez bikova se uredi, pa se dva uređena niza spoje.
    fn expected(secret: &str, guess: &str) -> String {
        let (mut a, mut b): (Vec<u8>, Vec<u8>) = secret
            .bytes()
            .zip(guess.bytes())
            .filter(|(a, b)| a != b)
            .unzip();
        let bulls = secret.len() - a.len();
        a.sort_unstable();
        b.sort_unstable();
        let (mut i, mut j, mut cows) = (0, 0, 0);
        while i < a.len() && j < b.len() {
            match a[i].cmp(&b[j]) {
                std::cmp::Ordering::Less => i += 1,
                std::cmp::Ordering::Greater => j += 1,
                std::cmp::Ordering::Equal => (i, j, cows) = (i + 1, j + 1, cows + 1),
            }
        }
        format!("{bulls}A{cows}B")
    }

    #[test]
    fn leetcode_examples() {
        check("1807", "7810", "1A3B");
        check("1123", "0111", "1A1B");
        check("1", "0", "0A0B");
        check("1", "1", "1A0B");
    }

    #[test]
    fn repeated_digits() {
        check("11233", "01113", "2A1B");
        // cifra koja je bik ne sme da bude i krava
        check("10", "11", "1A0B");
        check("1122", "2211", "0A4B");
        check("1122", "1222", "3A0B");
        check("1112", "2111", "2A2B");
        check("0000", "0000", "4A0B");
        check("0012", "1200", "0A4B");
    }

    /// Svi parovi do pet cifara nad tri cifre.
    #[test]
    fn every_short_pair() {
        let spell = |code: usize, n: u32| -> String {
            (0..n)
                .map(|i| ["0", "5", "9"][code / 3_usize.pow(i) % 3])
                .collect()
        };
        for n in 1..=5 {
            for a in 0..3_usize.pow(n) {
                for b in 0..3_usize.pow(n) {
                    let (secret, guess) = (spell(a, n), spell(b, n));
                    check(&secret, &guess, &expected(&secret, &guess));
                }
            }
        }
    }

    #[test]
    fn random_and_longest() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..3_000 {
            let n = if round < 100 { 1_000 } else { 1 + below(40) };
            let digits = 1 + below(10);
            let mut number = || -> String {
                (0..n)
                    .map(|_| char::from(b'0' + below(digits) as u8))
                    .collect()
            };
            let (secret, guess) = (number(), number());
            check(&secret, &guess, &expected(&secret, &guess));
        }
        check(&"0".repeat(1_000), &"1".repeat(1_000), "0A0B");
        check(&"7".repeat(1_000), &"7".repeat(1_000), "1000A0B");
        let shifted = |from: usize| "0123456789".repeat(101)[from..from + 1_000].to_string();
        check(&shifted(0), &shifted(1), "0A1000B");
    }
}
