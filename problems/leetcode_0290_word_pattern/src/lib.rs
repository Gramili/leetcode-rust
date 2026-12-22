//! LeetCode 290: Word Pattern.
//! https://leetcode.com/problems/word-pattern/
//!
//! Da li tekst prati obrazac: svako slovo obrasca znači tačno jednu reč, a
//! dva različita slova nikad istu. Obrazac ima do 300 malih slova, a tekst
//! do 3000 znakova, sa po jednim razmakom između reči.

pub mod last_place;
pub mod letter_table;
pub mod two_maps;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("two_maps", two_maps::word_pattern),
    ("last_place", last_place::word_pattern),
    ("letter_table", letter_table::word_pattern),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(pattern: &str, s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(pattern.to_string(), s.to_string());
            assert_eq!(got, expected, "{name}: {pattern:?} {s:?}");
        }
    }

    /// Uzor: na svaka dva mesta oba kažu isto, „isto“ ili „različito“.
    fn expected(pattern: &str, s: &str) -> bool {
        let (letters, words) = (pattern.as_bytes(), s.split(' ').collect::<Vec<_>>());
        let n = letters.len();
        n == words.len()
            && (0..n).all(|j| (0..j).all(|i| (letters[i] == letters[j]) == (words[i] == words[j])))
    }

    #[test]
    fn leetcode_examples() {
        check("abba", "dog cat cat dog", true);
        check("abba", "dog cat cat fish", false);
        check("aaaa", "dog cat cat dog", false);
    }

    /// Dva slova za istu reč: jedna mapa od slova ka reči to ne vidi.
    #[test]
    fn other_direction() {
        check("abba", "dog dog dog dog", false);
        check("abcb", "pas mis pas mis", false);
        check("ab", "pas pas", false);
    }

    #[test]
    fn different_lengths() {
        check("aba", "pas mis pas mis", false);
        check("abab", "pas mis pas", false);
        check("a", "pas pas", false);
        check("aa", "pas", false);
        check("a", "pas", true);
    }

    /// Reč koja je ista kao slovo, i reč koja je početak druge reči.
    #[test]
    fn similar_words() {
        check("ab", "b a", true);
        check("abc", "b c a", true);
        check("ab", "a aa", true);
        check("aa", "a aa", false);
    }

    /// Svi obrasci i svi tekstovi do pet mesta nad tri slova i tri reči.
    #[test]
    fn every_short_input() {
        for n in 1..=5_u32 {
            for m in 1..=5_u32 {
                if n.abs_diff(m) > 1 {
                    continue;
                }
                for a in 0..3_u32.pow(n) {
                    let digit = |code: u32, i: u32| (code / 3_u32.pow(i) % 3) as usize;
                    let pattern: String = (0..n).map(|i| ["a", "b", "z"][digit(a, i)]).collect();
                    for b in 0..3_u32.pow(m) {
                        let words: Vec<&str> =
                            (0..m).map(|i| ["pas", "mis", "a"][digit(b, i)]).collect();
                        let s = words.join(" ");
                        check(&pattern, &s, expected(&pattern, &s));
                    }
                }
            }
        }
    }

    /// Najveća ograničenja: 300 slova i reči, a greška tek na kraju.
    #[test]
    fn longest() {
        let pattern: String = (0..300_u32)
            .map(|i| char::from(b'a' + (i * 7 % 26) as u8))
            .collect();
        let word = |c: char| format!("{}{c}", "x".repeat(8));
        let words: Vec<String> = pattern.chars().map(word).collect();
        let s = words.join(" ");
        assert_eq!(s.len(), 2_999);
        check(&pattern, &s, true);
        let broken = format!("{}q", &s[..s.len() - 1]);
        check(&pattern, &broken, s == broken);
        check(&pattern[1..], &s, false);
    }
}
