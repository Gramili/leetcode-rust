//! LeetCode 166: Fraction to Recurring Decimal.
//! https://leetcode.com/problems/fraction-to-recurring-decimal/
//!
//! Data su dva cela broja, brojilac i imenilac. Vrati razlomak kao
//! decimalan zapis, a deo koji se ponavlja stavi u zagrade.

pub mod floyd;
pub mod hash_map;
pub mod linear_search;
pub mod number_theory;

pub type Solver = fn(i32, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear_search", linear_search::fraction_to_decimal),
    ("hash_map", hash_map::fraction_to_decimal),
    ("floyd", floyd::fraction_to_decimal),
    ("number_theory", number_theory::fraction_to_decimal),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, den: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num, den), expected, "{name}: {num}/{den}");
        }
    }

    /// Nezavisna provera, bez traženja kruga: zapis se razvije u dugačak
    /// niz cifara i uporedi sa deljenjem, a zagrade moraju da budu
    /// najkraće moguće i što ranije.
    fn verify(num: i32, den: i32, text: &str) {
        let (n, d) = (i64::from(num), i64::from(den));
        let negative = (n < 0) != (d < 0) && n != 0;
        assert_eq!(text.starts_with('-'), negative, "{num}/{den}: {text}");
        let (n, d) = (n.unsigned_abs(), d.unsigned_abs());
        let body = text.trim_start_matches('-');
        let (whole, frac) = body.split_once('.').unwrap_or((body, ""));
        assert_eq!(whole, (n / d).to_string(), "{num}/{den}: {text}");
        let (lead, period) = match frac.split_once('(') {
            Some((lead, rest)) => (lead, rest.strip_suffix(')').unwrap()),
            None => (frac, ""),
        };
        assert!(!lead.contains(')') && !period.contains('('));
        // Dovoljno dugo razvijanje, pa poređenje sa deljenjem.
        let total = lead.len() + 3 * period.len().max(1);
        let mut expanded: Vec<u8> = lead.bytes().collect();
        while !period.is_empty() && expanded.len() < total {
            expanded.extend(period.bytes());
        }
        let mut rem = n % d;
        for (k, &c) in expanded.iter().enumerate() {
            rem *= 10;
            assert_eq!(u64::from(c - b'0'), rem / d, "{num}/{den} cifra {k}");
            rem %= d;
        }
        if period.is_empty() {
            assert_eq!(rem, 0, "{num}/{den}: zapis nije konačan");
            assert!(!lead.ends_with('0') || lead.is_empty());
            return;
        }
        assert_ne!(period, "0", "{num}/{den}: period nula");
        // Period kreće što ranije: poslednja cifra pre njega se razlikuje
        // od njegove poslednje cifre.
        assert!(lead.is_empty() || lead.as_bytes().last() != period.as_bytes().last());
        // Period nije ponavljanje kraćeg dela.
        let p = period.len();
        for q in (1..p).filter(|q| p % q == 0) {
            assert_ne!(period, period[..q].repeat(p / q), "{num}/{den}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(1, 2, "0.5");
        check(2, 1, "2");
        check(4, 333, "0.(012)");
    }

    #[test]
    fn classic_fractions() {
        check(1, 3, "0.(3)");
        check(2, 3, "0.(6)");
        check(1, 6, "0.1(6)");
        check(1, 7, "0.(142857)");
        check(22, 7, "3.(142857)");
        check(1, 12, "0.08(3)");
        check(1, 90, "0.0(1)");
        check(1, 99, "0.(01)");
        check(1, 8, "0.125");
        check(7, 12, "0.58(3)");
        check(1, 333, "0.(003)");
        check(1, 17, "0.(0588235294117647)");
    }

    #[test]
    fn signs_and_zero() {
        check(0, 3, "0");
        check(0, -5, "0");
        check(-1, 2, "-0.5");
        check(1, -2, "-0.5");
        check(-1, -2, "0.5");
        check(-50, 8, "-6.25");
        check(-1, 3, "-0.(3)");
        check(-6, 3, "-2");
    }

    #[test]
    fn limits() {
        check(i32::MIN, -1, "2147483648");
        check(i32::MIN, 1, "-2147483648");
        check(-1, i32::MIN, "0.0000000004656612873077392578125");
        check(
            i32::MAX,
            i32::MIN,
            "-0.999999999534338712692260742187500".trim_end_matches('0'),
        );
        check(i32::MIN, i32::MIN, "1");
        check(i32::MAX, i32::MAX, "1");
        // 2^31 − 1 je prost, a 1/(2^31 − 1) ima period od 195 miliona cifara, pa ga
        // zadatak isključuje (odgovor je kraći od 10.000 znakova).
        check(1_000_000_000, 1_000, "1000000");
        check(2_147_483_647, 1_000, "2147483.647");
        check(-2_147_483_647, 3, "-715827882.(3)");
    }

    /// Prost broj 9967 daje period dužine 9966, skoro do granice zadatka.
    #[test]
    fn long_period() {
        let expected = hash_map::fraction_to_decimal(1, 9967);
        assert_eq!(expected.len(), 9966 + 4);
        verify(1, 9967, &expected);
        check(1, 9967, &expected);
        check(
            -123_456_789,
            9967,
            &hash_map::fraction_to_decimal(-123_456_789, 9967),
        );
    }

    /// Svi razlomci sa malim imeniocem, i svi zajedno sa nezavisnom proverom.
    #[test]
    fn every_small_fraction() {
        for den in (-150..=150).filter(|&d| d != 0) {
            for num in -160..=160 {
                let expected = hash_map::fraction_to_decimal(num, den);
                verify(num, den, &expected);
                check(num, den, &expected);
            }
        }
    }

    /// Slučajni veliki brojevi, a imenioci sa kratkim periodom.
    #[test]
    fn random_large() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        };
        // 2^a * 5^b * (mali broj), pa i velik imenilac ima kratak zapis.
        for _ in 0..3_000 {
            let small = [1, 3, 7, 9, 11, 13, 27, 37, 41, 101, 271][(next() % 11) as usize];
            let den = (small << (next() % 12)) * 5_i64.pow((next() % 6) as u32);
            let den = if next() % 2 == 0 { -den } else { den } as i32;
            let num = next() as i32;
            let expected = hash_map::fraction_to_decimal(num, den);
            verify(num, den, &expected);
            check(num, den, &expected);
        }
    }
}
