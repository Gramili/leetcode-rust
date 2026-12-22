//! LeetCode 76: Minimum Window Substring.
//! https://leetcode.com/problems/minimum-window-substring/
//!
//! Dati su tekstovi `s` i `t`. Vrati najkraći neprekidan deo teksta `s` koji
//! sadrži sva slova iz `t`, računajući i ponavljanja, ili prazan tekst.

pub mod brute_force;
pub mod needed_only;
pub mod search_length;
pub mod sliding_window;

pub type Solver = fn(String, String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::min_window),
    ("search_length", search_length::min_window),
    ("sliding_window", sliding_window::min_window),
    ("needed_only", needed_only::min_window),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, t: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), t.to_string());
            assert_eq!(got, expected, "{name}: {s:?} {t:?}");
        }
    }

    /// Po definiciji: svako slovo iz `t` se javlja bar toliko puta.
    fn covers(part: &str, t: &str) -> bool {
        let count = |text: &str, c| text.chars().filter(|&x| x == c).count();
        t.chars().all(|c| count(part, c) >= count(t, c))
    }

    #[test]
    fn leetcode_examples() {
        check("ADOBECODEBANC", "ABC", "BANC");
        check("a", "a", "a");
        check("a", "aa", "");
    }

    /// Slovo koje se traži dvaput mora dvaput i da se nađe.
    #[test]
    fn repeated_letters() {
        check("ABCAXA", "AA", "AXA");
        check("aabbcc", "abcc", "abbcc");
        check("bba", "ab", "ba");
    }

    /// Velika i mala slova se razlikuju.
    #[test]
    fn letter_case_matters() {
        check("aAbB", "AB", "AbB");
        check("ab", "A", "");
    }

    #[test]
    fn edges() {
        check("xyz", "zyx", "xyz");
        check("ab", "abc", "");
        check("cabwefgewcwaefgcf", "cae", "cwae");
        check("zzzz", "a", "");
    }

    /// Gornja granica zadatka, bez grube sile.
    #[test]
    fn longest_input() {
        let n = 100_000;
        for (name, solve) in &SOLUTIONS[1..] {
            let s = format!("b{}b{}", "a".repeat(n / 2), "a".repeat(n / 2 - 2));
            let part = solve(s.clone(), "bb".to_string());
            assert_eq!(part.len(), n / 2 + 2, "{name}");
            assert_eq!(solve(s.clone(), s.clone()), s, "{name}");
        }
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
        for _ in 0..20_000 {
            let letters = 1 + next(5);
            let mut random = |most: u64| -> String {
                (0..1 + next(most))
                    .map(|_| char::from(b"abCDe"[next(letters) as usize]))
                    .collect()
            };
            let (s, t) = (random(14), random(5));
            // Najkraći, a među jednako dugim prvi sleva.
            let expected = (1..=s.len())
                .flat_map(|len| (0..=s.len() - len).map(move |a| (a, len)))
                .map(|(a, len)| &s[a..a + len])
                .find(|part| covers(part, &t))
                .unwrap_or("");
            check(&s, &t, expected);
        }
    }
}
