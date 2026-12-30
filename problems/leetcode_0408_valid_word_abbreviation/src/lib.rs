//! LeetCode 408: Valid Word Abbreviation.
//! https://leetcode.com/problems/valid-word-abbreviation/
//!
//! Da li je `abbr` ispravna skraćenica reči `word`: broj stoji umesto tačno
//! toliko preskočenih slova, bez vodećih nula. Reč ima od 1 do 20 malih
//! slova, a skraćenica od 1 do 10 malih slova i cifara.

pub mod expand;
pub mod two_pointers;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 2] = [
    ("expand", expand::valid_word_abbreviation),
    ("two_pointers", two_pointers::valid_word_abbreviation),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(word: &str, abbr: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(word.to_string(), abbr.to_string());
            assert_eq!(got, expected, "{name}: {word} {abbr}");
        }
    }

    /// Sve ispravne skraćenice reči, po definiciji: svaki izbor sakrivenih
    /// slova (jedinice u `mask`) daje tačno jednu.
    fn all(word: &str) -> HashSet<String> {
        (0_u32..1 << word.len())
            .map(|mask| {
                let (mut text, mut run) = (String::new(), 0);
                for (i, c) in word.char_indices() {
                    if mask >> i & 1 == 1 {
                        run += 1;
                        continue;
                    }
                    if run > 0 {
                        text += &run.to_string();
                        run = 0;
                    }
                    text.push(c);
                }
                if run > 0 {
                    text += &run.to_string();
                }
                text
            })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("internationalization", "i12iz4n", true);
        check("apple", "a2e", false);
        // Primeri iz teksta zadatka.
        for abbr in ["s10n", "sub4u4", "12", "su3i1u2on", "substitution"] {
            check("substitution", abbr, true);
        }
        for abbr in ["s55n", "s010n", "s0ubstitution"] {
            check("substitution", abbr, false);
        }
    }

    #[test]
    fn zeros() {
        check("a", "0", false);
        check("a", "01", false);
        check("a", "a0", false);
        check("ab", "a01", false);
        // Nula unutar broja je obična cifra.
        check("abcdefghij", "10", true);
        check("abcdefghijk", "10k", true);
        check("abcdefghijabcdefghij", "20", true);
    }

    #[test]
    fn number_at_the_end() {
        check("apple", "a4", true);
        check("apple", "a3", false);
        check("apple", "a5", false);
        check("apple", "5", true);
        check("apple", "4", false);
        check("apple", "6", false);
    }

    #[test]
    fn lengths_differ() {
        check("apple", "appl", false);
        check("appl", "apple", false);
        check("a", "aa", false);
        check("a", "a1", false);
        check("ab", "abc1", false);
        check("a", "abcdefghi1", false);
        check("a", "abcdefghij", false);
        check("ab", "2a", false);
    }

    /// Preko 32 bita, i preko 64 bita za duže skraćenice nego što zadatak
    /// dozvoljava.
    #[test]
    fn huge_numbers() {
        check("a", "2147483647", false);
        check("a", "4294967297", false);
        check("a", "9999999999", false);
        check("abc", "a999999999", false);
        check("a", "18446744073709551617", false);
        check("ab", "a18446744073709551617", false);
        check("a", &"9".repeat(1_000), false);
    }

    /// Za kratke reči: svaki tekst do pet znakova nad malom azbukom,
    /// upoređen sa spiskom svih ispravnih skraćenica.
    #[test]
    fn every_short_abbreviation() {
        let signs = ['a', 'b', '0', '1', '2', '3'];
        let mut texts = vec![String::new()];
        for from in 0.. {
            if from == texts.len() || texts[from].len() == 5 {
                break;
            }
            for c in signs {
                let next = format!("{}{c}", texts[from]);
                texts.push(next);
            }
        }
        for word in ["a", "ab", "aa", "aba", "abab", "abba", "aabab"] {
            let good = all(word);
            for abbr in &texts[1..] {
                check(word, abbr, good.contains(abbr));
            }
        }
    }

    /// Duže reči: ispravne skraćenice, i iste sa jednim izmenjenim znakom.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for n in [10, 11, 12, 13] {
            let word: String = (0..n).map(|_| (b'a' + below(3) as u8) as char).collect();
            let good = all(&word);
            for abbr in &good {
                check(&word, abbr, true);
                let mut bytes = abbr.clone().into_bytes();
                let i = below(bytes.len());
                bytes[i] = b"abc0123456789"[below(13)];
                let changed = String::from_utf8(bytes).unwrap();
                check(&word, &changed, good.contains(&changed));
            }
        }
    }
}
