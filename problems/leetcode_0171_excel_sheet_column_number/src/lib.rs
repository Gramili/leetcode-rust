//! LeetCode 171: Excel Sheet Column Number.
//! https://leetcode.com/problems/excel-sheet-column-number/
//!
//! Dat je naziv kolone u tabeli, od "A" do "FXSHRXW". Vrati njen redni broj:
//! A je 1, Z je 26, AA je 27, AB je 28, ZY je 701.

pub mod horner;
pub mod place_weights;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] = [
    ("horner", horner::title_to_number),
    ("place_weights", place_weights::title_to_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(title: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(title.to_string()), expected, "{name}: {title}");
        }
    }

    /// Obrnut smer (zadatak 168), da bi se proverilo vraćanje na isto.
    fn title(mut n: u32) -> String {
        let mut letters = Vec::new();
        while n > 0 {
            n -= 1;
            letters.push(b'A' + (n % 26) as u8);
            n /= 26;
        }
        letters.reverse();
        String::from_utf8(letters).unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check("A", 1);
        check("AB", 28);
        check("ZY", 701);
    }

    /// Mesta na kojima naziv menja dužinu ili prvo slovo.
    #[test]
    fn borders() {
        check("Z", 26);
        check("AA", 27);
        check("AZ", 52);
        check("BA", 53);
        check("ZZ", 702);
        check("AAA", 703);
        check("AZB", 1354);
        check("AZZ", 1378);
        check("BAA", 1379);
        check("ZZZ", 18_278);
        check("AAAA", 18_279);
    }

    /// Najveći ulaz je tačno `i32::MAX`. U testu se prelivanje prijavljuje,
    /// pa ovo proverava i međurezultate, a ne samo odgovor.
    #[test]
    fn largest_input() {
        check("FXSHRXW", i32::MAX);
        check("FXSHRXV", i32::MAX - 1);
    }

    /// Brojanje kolona redom: naziv sledeće kolone mora da bude za jedan veći.
    #[test]
    fn first_20_000_in_order() {
        for n in 1..=20_000 {
            check(&title(n), n as i32);
        }
    }

    #[test]
    fn random_round_trip() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..20_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state % i32::MAX as u64) as u32 + 1;
            check(&title(n), n as i32);
        }
    }
}
