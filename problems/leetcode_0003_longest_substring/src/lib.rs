//! LeetCode 3: Longest Substring Without Repeating Characters.
//! https://leetcode.com/problems/longest-substring-without-repeating-characters/
//!
//! Dat je tekst `s`. Vrati dužinu najduže podniske (neprekidnog dela) u kojoj
//! se nijedan znak ne ponavlja. Tekst ima do 50.000 ASCII znakova.

pub mod brute_force;
pub mod last_seen;
pub mod last_seen_map;
pub mod window_set;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::length_of_longest_substring),
    ("window_set", window_set::length_of_longest_substring),
    ("last_seen_map", last_seen_map::length_of_longest_substring),
    ("last_seen", last_seen::length_of_longest_substring),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Po definiciji: proveri svaku podnisku, bez ikakve prečice.
    fn by_definition(s: &[u8]) -> i32 {
        let unique = |part: &[u8]| (1..part.len()).all(|i| !part[..i].contains(&part[i]));
        let mut best = 0;
        for from in 0..s.len() {
            for to in from + 1..=s.len() {
                if unique(&s[from..to]) {
                    best = best.max(to - from);
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check("abcabcbb", 3);
        check("bbbbb", 1);
        check("pwwkew", 3);
    }

    #[test]
    fn empty_and_single() {
        check("", 0);
        check(" ", 1);
        check("a", 1);
    }

    /// Samo rešenje sa mapom radi i van ASCII: č i š su po dva bajta.
    #[test]
    fn map_counts_letters_not_bytes() {
        let solve = last_seen_map::length_of_longest_substring;
        assert_eq!(solve("čaša".to_string()), 3);
        assert_eq!(solve("ččšš".to_string()), 2);
        assert_eq!(solve("日本語".to_string()), 3);
    }

    /// Stari položaj znaka je levo od prozora i ne sme da ga proširi.
    #[test]
    fn left_edge_never_goes_back() {
        check("abba", 2);
        check("abcbda", 4);
        check("tmmzuxt", 5);
    }

    #[test]
    fn digits_symbols_and_whole_ascii() {
        check("a1 !a", 4);
        let all: String = (0..128_u8).map(char::from).collect();
        check(&all, 128);
        check(&all.repeat(3), 128);
    }

    /// Svi tekstovi do sedam znakova nad azbukom od četiri slova.
    #[test]
    fn all_short_texts() {
        for len in 0..=7 {
            for code in 0..4_usize.pow(len) {
                let s: Vec<u8> = (0..len)
                    .map(|i| b'a' + (code / 4_usize.pow(i) % 4) as u8)
                    .collect();
                let expected = by_definition(&s);
                check(std::str::from_utf8(&s).unwrap(), expected);
            }
        }
    }

    #[test]
    fn upper_limit() {
        check(&"a".repeat(50_000), 1);
        check(&"abcdefghij".repeat(5_000), 10);
    }
}
