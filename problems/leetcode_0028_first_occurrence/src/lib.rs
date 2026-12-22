//! LeetCode 28: Find the Index of the First Occurrence in a String.
//! https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/
//!
//! Dati su tekst `haystack` i reč `needle`. Vrati mesto prvog pojavljivanja
//! reči u tekstu, ili -1 ako je nema.

pub mod brute_force;
pub mod built_in;
pub mod horspool;
pub mod kmp;
pub mod rolling_hash;

pub type Solver = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::str_str),
    ("rolling_hash", rolling_hash::str_str),
    ("horspool", horspool::str_str),
    ("kmp", kmp::str_str),
    ("built_in", built_in::str_str),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(haystack: &str, needle: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(haystack.to_string(), needle.to_string());
            assert_eq!(got, expected, "{name}: {haystack:?} {needle:?}");
        }
    }

    /// Po definiciji: prvo mesto od kog tekst počinje traženom rečju.
    fn by_definition(haystack: &str, needle: &str) -> i32 {
        (0..haystack.len())
            .find(|&at| haystack[at..].starts_with(needle))
            .map_or(-1, |at| at as i32)
    }

    #[test]
    fn leetcode_examples() {
        check("sadbutsad", "sad", 0);
        check("leetcode", "leeto", -1);
    }

    #[test]
    fn edges() {
        check("a", "a", 0);
        check("a", "b", -1);
        check("ab", "abc", -1);
        check("abc", "abc", 0);
        check("abc", "c", 2);
    }

    /// Posle neuspeha ne sme da se preskoči sve što je već pročitano.
    #[test]
    fn match_starts_inside_a_failed_one() {
        check("aabaabaaf", "aabaaf", 3);
        check("mississippi", "issip", 4);
        check("aaaab", "aab", 2);
    }

    /// Nađene su probanjem: heš im je isti, a slova nisu.
    const COLLISION: (&str, &str) = ("telosak", "sanumis");

    /// Dve reči sa istim hešom: pogodak mora da se potvrdi slovima.
    #[test]
    fn equal_hash_is_not_equal_text() {
        let hash = |word: &str| {
            word.bytes()
                .fold(0, |h: u64, b| (h * 31 + u64::from(b)) % 1_000_000_007)
        };
        let (a, b) = COLLISION;
        assert_ne!(a, b);
        assert_eq!(hash(a), hash(b));
        check(a, b, -1);
        check(&format!("{a}{b}"), b, 7);
    }

    /// Najgori oblik za grubu silu, na gornjoj granici zadatka.
    #[test]
    fn largest_input() {
        let text = format!("{}b", "a".repeat(9_999));
        let word = format!("{}b", "a".repeat(4_999));
        check(&text, &word, 5_000);
        check(&text, &"a".repeat(10_000), -1);
    }

    #[test]
    fn random_texts_match_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..40_000 {
            let letters = 1 + next(3);
            let (n, m) = (1 + next(20), 1 + next(6));
            let mut random = |len: u64| -> String {
                (0..len)
                    .map(|_| char::from(b'a' + next(letters) as u8))
                    .collect()
            };
            let (haystack, needle) = (random(n), random(m));
            check(&haystack, &needle, by_definition(&haystack, &needle));
        }
    }
}
