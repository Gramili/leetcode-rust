//! LeetCode 214: Shortest Palindrome.
//! https://leetcode.com/problems/shortest-palindrome/
//!
//! Najkraći palindrom koji nastaje dopisivanjem slova ispred teksta.

pub mod brute_force;
pub mod kmp;
pub mod manacher;
pub mod rolling_hash;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::shortest_palindrome),
    ("rolling_hash", rolling_hash::shortest_palindrome),
    ("manacher", manacher::shortest_palindrome),
    ("kmp", kmp::shortest_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string());
            assert!(got == expected, "{name}: {:.40}", s);
        }
    }

    /// Uzor po definiciji: dodaj 0, 1, 2... slova sa kraja, obrnutih, dok
    /// ceo rezultat ne bude palindrom.
    fn by_definition(s: &str) -> String {
        let backwards: String = s.chars().rev().collect();
        (0..=s.len())
            .map(|k| format!("{}{s}", &backwards[..k]))
            .find(|t| t.chars().eq(t.chars().rev()))
            .unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check("aacecaaa", "aaacecaaa");
        check("abcd", "dcbabcd");
    }

    #[test]
    fn edges() {
        check("", "");
        check("a", "a");
        check("ab", "bab");
        check("aa", "aa");
        check("abba", "abba"); // već je palindrom
        check("abb", "bbabb"); // palindrom na kraju ne pomaže
        check("abbacd", "dcabbacd"); // paran početak
    }

    /// Poznatiji oblik istog rešenja: granica teksta s + # + obrnuto(s).
    /// Bez razdvajača granica sme da pređe preko spoja, pa bude predugačka.
    #[test]
    fn joined_text_needs_a_separator() {
        let border = |text: String| {
            let parts = (0..text.len()).rev();
            let mut sizes = parts.filter(|&len| text.ends_with(&text[..len]));
            sizes.next().unwrap()
        };
        let back = |s: &str| s.chars().rev().collect::<String>();
        for (s, kept) in [("aacecaaa", 7), ("abcd", 1), ("aa", 2), ("abbacd", 4)] {
            assert_eq!(border(format!("{s}#{}", back(s))), kept, "{s}");
        }
        assert_eq!(border("aa".to_string() + &back("aa")), 3); // a treba 2
    }

    /// Najveće ograničenje: 50.000 slova.
    #[test]
    fn longest_text() {
        let same = "a".repeat(50_000);
        check(&same, &same);
        let last = format!("{}b", "a".repeat(49_999));
        check(&last, &format!("b{last}"));
        let first = format!("b{}", "a".repeat(49_999));
        check(&first, &format!("{}{first}", "a".repeat(49_999)));
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 11) % limit
        };
        for _ in 0..20_000 {
            let letters = 1 + below(4);
            let n = below(16);
            let s: String = (0..n)
                .map(|_| char::from(b'a' + below(letters) as u8))
                .collect();
            check(&s, &by_definition(&s));
        }
    }
}
