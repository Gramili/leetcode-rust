//! LeetCode 151: Reverse Words in a String.
//! https://leetcode.com/problems/reverse-words-in-a-string/
//!
//! Tekst ima reči (slova i cifre) i razmake. Vrati reči obrnutim redom,
//! razdvojene sa po jednim razmakom, bez razmaka na krajevima.

pub mod prepend_words;
pub mod reverse_in_place;
pub mod scan_from_end;
pub mod split_rev_join;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("split_rev_join", split_rev_join::reverse_words),
    ("prepend_words", prepend_words::reverse_words),
    ("scan_from_end", scan_from_end::reverse_words),
    ("reverse_in_place", reverse_in_place::reverse_words),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Prost uzor: deli na svakom razmaku i izbacuje prazne delove.
    fn reference(s: &str) -> String {
        let mut words: Vec<&str> = s.split(' ').filter(|w| !w.is_empty()).collect();
        words.reverse();
        words.join(" ")
    }

    #[test]
    fn leetcode_examples() {
        check("the sky is blue", "blue is sky the");
        check("  hello world  ", "world hello");
        check("a good   example", "example good a");
    }

    #[test]
    fn single_word_and_edges() {
        check("a", "a");
        check("   a   ", "a");
        check("abc", "abc");
        check("1 2", "2 1");
        check("x  ", "x");
        check("  x", "x");
    }

    #[test]
    fn longest_inputs() {
        let words: Vec<String> = (0..2_000).map(|i| format!("w{i}")).collect();
        let s = words.join("  ");
        check(&s, &reference(&s));
        check(&"z".repeat(10_000), &"z".repeat(10_000));
        let spaced = format!("{}k{}", " ".repeat(5_000), " ".repeat(4_999));
        check(&spaced, "k");
    }

    /// Svaki raspored slova `a`, `b` i razmaka do 9 znakova.
    #[test]
    fn every_short_text() {
        for len in 1..=9u32 {
            for code in 0..3u32.pow(len) {
                let s: String = (0..len)
                    .map(|i| [' ', 'a', 'b'][(code / 3u32.pow(i) % 3) as usize])
                    .collect();
                if s.trim().is_empty() {
                    continue;
                }
                check(&s, &reference(&s));
            }
        }
    }

    #[test]
    fn random_against_reference() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..500 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let len = 1 + (state % 60) as usize;
            let s: String = (0..len)
                .map(|i| match (state >> (i % 50)) % 4 {
                    0 => ' ',
                    1 => 'q',
                    2 => '7',
                    _ => 'Z',
                })
                .collect();
            if !s.trim().is_empty() {
                check(&s, &reference(&s));
            }
        }
    }
}
