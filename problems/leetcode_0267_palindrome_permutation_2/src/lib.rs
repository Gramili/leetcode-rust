//! LeetCode 267: Palindrome Permutation II.
//! https://leetcode.com/problems/palindrome-permutation-ii/
//!
//! Svi različiti palindromi koji se mogu složiti od svih slova reči, u bilo
//! kom redu; prazan spisak ako ih nema. Reč ima od 1 do 16 malih slova.

pub mod both_ends;
pub mod filter_all;
pub mod next_half;

pub type Solution = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("filter_all", filter_all::generate_palindromes),
    ("both_ends", both_ends::generate_palindromes),
    ("next_half", next_half::generate_palindromes),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{BTreeSet, HashSet};

    /// Redosled nije propisan, ali sva tri rešenja daju abecedni.
    fn check(s: &str, expected: &[&str]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Uzor: svih n! redosleda, a skup izbaci ponovljene.
    fn expected(s: &str) -> Vec<String> {
        fn visit(word: &mut Vec<u8>, from: usize, found: &mut BTreeSet<String>) {
            if from == word.len() {
                if word.iter().eq(word.iter().rev()) {
                    found.insert(String::from_utf8(word.clone()).unwrap());
                }
                return;
            }
            for i in from..word.len() {
                word.swap(from, i);
                visit(word, from + 1, found);
                word.swap(from, i);
            }
        }
        let mut found = BTreeSet::new();
        visit(&mut s.as_bytes().to_vec(), 0, &mut found);
        found.into_iter().collect()
    }

    #[test]
    fn leetcode_examples() {
        check("aabb", &["abba", "baab"]);
        check("abc", &[]);
    }

    #[test]
    fn borders() {
        check("a", &["a"]);
        check("ab", &[]);
        check("zz", &["zz"]);
        check("aaaaaa", &["aaaaaa"]);
        // slovo iz sredine ima i par
        check("aaabb", &["ababa", "baaab"]);
        // dva neparna, a oba imaju i par
        check("aaabbb", &[]);
        check("abcbbab", &["abbcbba", "babcbab", "bbacabb"]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..2_000 {
            let (n, abc) = (1 + below(7), 1 + below(4));
            let word: String = (0..n)
                .map(|_| char::from(b'a' + below(abc) as u8))
                .collect();
            let expected = expected(&word);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(word.clone()), expected, "{name}: {word:?}");
            }
        }
    }

    /// Najduža reč: 16 slova. Grubu silu ovde ne vredi čekati.
    #[test]
    fn longest() {
        let cases = [
            ("aabbccddeeffgghh", 40_320), // 8!
            ("aaaabbbbccccdddd", 2_520),  // 8! / (2! 2! 2! 2!)
            ("aabbccddeeffggg", 5_040),   // 7!, a g je i u sredini
            ("aaaaaaaaaaaaaaaa", 1),
            ("abcdefghijklmnop", 0),
        ];
        for (word, count) in cases {
            let found = both_ends::generate_palindromes(word.into());
            let other = next_half::generate_palindromes(word.into());
            assert_eq!(found, other);
            assert_eq!(found.len(), count, "{word}");
            // mesto je zauzeto tačno za onoliko koliko ih ima
            assert_eq!(other.capacity(), count, "{word}");
            assert_eq!(found.iter().collect::<HashSet<_>>().len(), count);
            let mut letters = word.as_bytes().to_vec();
            letters.sort_unstable();
            for text in &found {
                assert!(text.bytes().eq(text.bytes().rev()));
                let mut own = text.as_bytes().to_vec();
                own.sort_unstable();
                assert_eq!(own, letters);
            }
        }
    }
}
