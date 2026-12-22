//! LeetCode 65: Valid Number.
//! https://leetcode.com/problems/valid-number/
//!
//! Da li je ceo tekst ispravno zapisan broj? Broj je ceo ili decimalan, sa
//! znakom po želji, a iza njega može da stoji `e` i ceo broj kao izložilac.

pub mod flags;
pub mod grammar;
pub mod library_parse;
pub mod state_table;

pub type Solver = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("library_parse", library_parse::is_number),
    ("grammar", grammar::is_number),
    ("state_table", state_table::is_number),
    ("flags", flags::is_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("0", true);
        check("e", false);
        check(".", false);
    }

    #[test]
    fn valid_from_the_statement() {
        for s in [
            "2",
            "0089",
            "-0.1",
            "+3.14",
            "4.",
            "-.9",
            "2e10",
            "-90E3",
            "3e+7",
            "+6e-1",
            "53.5e93",
            "-123.456e789",
        ] {
            check(s, true);
        }
    }

    #[test]
    fn invalid_from_the_statement() {
        for s in ["abc", "1a", "1e", "e3", "99e2.5", "--6", "-+3", "95a54e53"] {
            check(s, false);
        }
    }

    /// Biblioteka ove tekstove prihvata kao f64, a zadatak ne.
    #[test]
    fn words_that_f64_accepts() {
        for s in ["inf", "-inf", "infinity", "+Infinity", "nan", "NaN"] {
            assert!(s.parse::<f64>().is_ok(), "{s}");
            check(s, false);
        }
    }

    #[test]
    fn signs_and_dots() {
        for s in [
            "+", "-", "+.", "-.e1", ".e1", "1+", "1-2", "1e1+", "1e+-1", "..1", "1..", "1.2.3",
            "1e.5", "1e1.", "+e1", "1e1e1", "1 ", "x",
        ] {
            check(s, false);
        }
        for s in ["+.8", "46.e3", ".5e-0", "005047e+6"] {
            check(s, true);
        }
    }

    #[test]
    fn longest_text() {
        check("12345678901234567890", true);
        check("-1234567.901234e-567", true);
        check("1234567890123456789e", false);
    }

    /// Svi tekstovi do 7 znakova iz malog skupa, poređeni sa definicijom
    /// napisanom na treći način: spiskom dozvoljenih oblika.
    #[test]
    fn every_short_text() {
        const LETTERS: [char; 6] = ['7', '+', '-', '.', 'e', 'x'];
        for length in 1..=7 {
            for mut code in 0..LETTERS.len().pow(length) {
                let text: String = (0..length)
                    .map(|_| {
                        let letter = LETTERS[code % LETTERS.len()];
                        code /= LETTERS.len();
                        letter
                    })
                    .collect();
                // Svaki niz cifara postaje jedna sedmica.
                let mut shape = text.replace('-', "+");
                while shape.contains("77") {
                    shape = shape.replace("77", "7");
                }
                let (base, power) = match shape.find('e') {
                    Some(at) => (&shape[..at], &shape[at..]),
                    None => (&shape[..], ""),
                };
                let base = base.strip_prefix('+').unwrap_or(base);
                let expected =
                    ["7", "7.", ".7", "7.7"].contains(&base) && ["", "e7", "e+7"].contains(&power);
                check(&text, expected);
            }
        }
    }
}
