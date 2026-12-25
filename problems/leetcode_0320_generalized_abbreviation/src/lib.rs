//! LeetCode 320: Generalized Abbreviation.
//! https://leetcode.com/problems/generalized-abbreviation/
//!
//! Sve skraćenice reči: delovi koji se ne dodiruju zamene se svojom
//! dužinom. Reč ima od 1 do 15 malih slova, a redosled nije propisan.

pub mod backtracking;
pub mod bitmasks;
pub mod doubling;

pub type Solution = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::generate_abbreviations),
    ("bitmasks", bitmasks::generate_abbreviations),
    ("doubling", doubling::generate_abbreviations),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(word: &str, expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(word.to_string());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {word}");
        }
    }

    /// Da li je `short` ispravna skraćenica reči: brojevi preskaču slova,
    /// dva broja se ne dodiruju i nijedan ne počinje nulom.
    fn fits(word: &str, short: &str) -> bool {
        let mut rest = word;
        let mut text = short;
        while !text.is_empty() {
            let digits = text.len() - text.trim_start_matches(|c: char| c.is_ascii_digit()).len();
            if digits > 0 {
                let skip: usize = text[..digits].parse().unwrap();
                if text.starts_with('0') || skip > rest.len() {
                    return false;
                }
                (rest, text) = (&rest[skip..], &text[digits..]);
            } else {
                if !rest.starts_with(&text[..1]) {
                    return false;
                }
                (rest, text) = (&rest[1..], &text[1..]);
            }
        }
        rest.is_empty()
    }

    #[test]
    fn leetcode_examples() {
        check(
            "word",
            &[
                "4", "3d", "2r1", "2rd", "1o2", "1o1d", "1or1", "1ord", "w3", "w2d", "w1r1",
                "w1rd", "wo2", "wo1d", "wor1", "word",
            ],
        );
        check("a", &["1", "a"]);
    }

    #[test]
    fn equal_letters() {
        check("aa", &["2", "1a", "a1", "aa"]);
    }

    /// Sve su ispravne, sve različite, i ima ih 2ⁿ. Različiti izbori daju
    /// različit tekst, pa to troje zajedno znači da su tu tačno sve.
    #[test]
    fn every_length() {
        for (letters, n) in ["abcdefghijklmno", "aaaaaaaaaaaaaaa", "abbabaabbaababb"]
            .into_iter()
            .flat_map(|w| (1..=15).map(move |n| (w, n)))
        {
            let word = &letters[..n];
            let sample: HashSet<String> = bitmasks::generate_abbreviations(word.into())
                .into_iter()
                .collect();
            for (name, solve) in SOLUTIONS {
                let got = solve(word.to_string());
                assert_eq!(got.len(), 1 << n, "{name}: {word}");
                assert!(got.iter().all(|s| fits(word, s)), "{name}: {word}");
                let got: HashSet<String> = got.into_iter().collect();
                assert_eq!(got.len(), 1 << n, "{name}: {word}");
                assert_eq!(got, sample, "{name}: {word}");
            }
        }
    }

    /// Od desetog slova broj ima dve cifre.
    #[test]
    fn two_digit_numbers() {
        for (name, solve) in SOLUTIONS {
            let got = solve("abcdefghijklmno".to_string());
            for short in ["15", "a14", "10klmno", "a12n1", "14o", "abcdefghijklmno"] {
                assert!(got.iter().any(|s| s == short), "{name}: {short}");
            }
        }
    }
}
