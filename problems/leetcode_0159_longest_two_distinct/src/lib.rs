//! LeetCode 159: Longest Substring with At Most Two Distinct Characters.
//! https://leetcode.com/problems/longest-substring-with-at-most-two-distinct-characters/
//! (zadatak je na LeetCode-u premium)
//!
//! Dat je tekst `s`. Vrati dužinu najduže podniske (neprekidnog dela) u
//! kojoj su najviše dva različita znaka. Tekst ima od 1 do 10⁵ engleskih
//! slova.

pub mod brute_force;
pub mod last_run;
pub mod window_counts;
pub mod window_map;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    (
        "brute_force",
        brute_force::length_of_longest_substring_two_distinct,
    ),
    (
        "window_map",
        window_map::length_of_longest_substring_two_distinct,
    ),
    (
        "window_counts",
        window_counts::length_of_longest_substring_two_distinct,
    ),
    (
        "last_run",
        last_run::length_of_longest_substring_two_distinct,
    ),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Po definiciji: svaka podniska, i broj njenih različitih znakova.
    fn by_definition(s: &[u8]) -> i32 {
        let mut best = 0;
        for from in 0..s.len() {
            for to in from + 1..=s.len() {
                let mut kinds = s[from..to].to_vec();
                kinds.sort_unstable();
                kinds.dedup();
                if kinds.len() <= 2 {
                    best = best.max(to - from);
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check("eceba", 3);
        check("ccaabbb", 5);
    }

    #[test]
    fn shortest_texts() {
        check("a", 1);
        check("ab", 2);
        check("abc", 2);
        check("aaaa", 4);
    }

    /// Velika i mala slova su različiti znakovi.
    #[test]
    fn case_matters() {
        check("aAaB", 3);
        check("AaAa", 4);
    }

    /// Kad naiđe treći znak, ostaje samo poslednji niz istih.
    #[test]
    fn third_char_keeps_only_last_run() {
        check("abaccc", 4);
        check("aabbaac", 6);
        check("abbbcbbba", 7);
        check("abcabcabc", 2);
        check("aabbcc", 4);
    }

    /// Vrati se znak koji je ranije izbačen.
    #[test]
    fn returning_char_after_eviction() {
        check("abacab", 3);
        check("ababcbcbab", 5);
    }

    fn random_text(seed: u64, n: usize, kinds: u64) -> String {
        let mut s = seed;
        (0..n)
            .map(|_| {
                s ^= s << 13;
                s ^= s >> 7;
                s ^= s << 17;
                let k = (s % kinds) as u8;
                if k < 26 {
                    char::from(b'a' + k)
                } else {
                    char::from(b'A' + k - 26)
                }
            })
            .collect()
    }

    #[test]
    fn random_against_definition() {
        for seed in 1..600u64 {
            let n = 1 + (seed % 25) as usize;
            let s = random_text(seed * 7919, n, 2 + seed % 5);
            check(&s, by_definition(s.as_bytes()));
        }
    }

    /// Brza rešenja; gruba sila je na ovim ulazima O(n²), a testovi
    /// se prevode bez optimizacija.
    fn check_fast(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS.iter().filter(|s| s.0 != "brute_force") {
            assert_eq!(solve(s.to_string()), expected, "{name}");
        }
    }

    /// Najveće ograničenje: 10⁵ znakova.
    #[test]
    fn largest_inputs() {
        check_fast(&"a".repeat(100_000), 100_000);
        let two: String = (0..100_000).map(|i| ['x', 'Y'][i % 2]).collect();
        check_fast(&two, 100_000);
        let mut long = "ab".repeat(49_999);
        long.push_str("cc");
        check_fast(&long, 99_998);
        // Gruba sila na manjem tekstu istog oblika.
        check(&"ab".repeat(1_000), 2_000);
        // Nasumično: kratki delovi, pa je i gruba sila brza.
        for kinds in [3, 52] {
            let s = random_text(42 + kinds, 100_000, kinds);
            let expected = SOLUTIONS[1].1(s.clone());
            check(&s, expected);
        }
    }
}
