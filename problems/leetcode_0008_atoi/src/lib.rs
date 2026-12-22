//! LeetCode 8: String to Integer (atoi).
//! https://leetcode.com/problems/string-to-integer-atoi/
//!
//! Pročitaj ceo broj sa početka teksta: preskoči razmake, pročitaj najviše
//! jedan znak, pa cifre do prvog drugog znaka. Rezultat zadrži u `i32`.

pub mod library_parse;
pub mod single_pass;
pub mod state_machine;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("library_parse", library_parse::my_atoi),
    ("state_machine", state_machine::my_atoi),
    ("single_pass", single_pass::my_atoi),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("42", 42);
        check("   -042", -42);
        check("1337c0d3", 1337);
        check("0-1", 0);
        check("words and 987", 0);
    }

    #[test]
    fn nothing_to_read() {
        for s in ["", "   ", "+", "-", "  -", "words", ".5", "-a1"] {
            check(s, 0);
        }
    }

    /// Posle znaka mora odmah cifra: ni drugi znak ni razmak nisu dozvoljeni.
    #[test]
    fn one_sign_directly_before_digits() {
        check("+-12", 0);
        check("-+12", 0);
        check("--12", 0);
        check("  +  413", 0);
        check("+1", 1);
        check("00000-42a1234", 0);
    }

    #[test]
    fn only_the_space_character_is_skipped() {
        check("\t42", 0);
        check("\n42", 0);
        check(" 4 2", 4);
    }

    #[test]
    fn limits_of_i32() {
        check("2147483646", i32::MAX - 1);
        check("2147483647", i32::MAX);
        check("2147483648", i32::MAX);
        check("-2147483647", i32::MIN + 1);
        check("-2147483648", i32::MIN);
        check("-2147483649", i32::MIN);
        check("-91283472332", i32::MIN);
        check(&"9".repeat(200), i32::MAX);
        check(&format!("-{}", "9".repeat(199)), i32::MIN);
    }

    /// Dugačak broj ne mora da bude veliki.
    #[test]
    fn many_leading_zeros() {
        check(&format!("{}42", "0".repeat(198)), 42);
        check(&format!("-{}2147483648", "0".repeat(189)), i32::MIN);
    }

    /// Svi tekstovi do 6 znakova iz malog skupa: rešenja moraju da se slože.
    #[test]
    fn all_short_texts_agree() {
        const LETTERS: [char; 6] = [' ', '+', '-', '0', '7', 'x'];
        for length in 0..=6 {
            for mut code in 0..LETTERS.len().pow(length) {
                let text: String = (0..length)
                    .map(|_| {
                        let letter = LETTERS[code % LETTERS.len()];
                        code /= LETTERS.len();
                        letter
                    })
                    .collect();
                check(&text, single_pass::my_atoi(text.clone()));
            }
        }
    }

    /// Okolina obe granice, poređena sa računom u i64.
    #[test]
    fn around_both_limits() {
        for edge in [i64::from(i32::MIN), i64::from(i32::MAX), 0, 214_748_364] {
            for n in edge - 30..=edge + 30 {
                let expected = n.clamp(i64::from(i32::MIN), i64::from(i32::MAX));
                check(&format!(" {n}km"), expected as i32);
            }
        }
    }
}
