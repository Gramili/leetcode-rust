//! LeetCode 139: Word Break.
//! https://leetcode.com/problems/word-break/
//!
//! Može li tekst bez razmaka da se rastavi na reči iz rečnika? Ista reč
//! sme da se upotrebi više puta.

pub mod brute_force;
pub mod memo;
pub mod prefix_dp;
pub mod trie;

pub type Solver = fn(String, Vec<String>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::word_break),
    ("memo", memo::word_break),
    ("prefix_dp", prefix_dp::word_break),
    ("trie", trie::word_break),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn dict(words: &[&str]) -> Vec<String> {
        words.iter().map(|w| w.to_string()).collect()
    }

    fn check_with(solutions: &[(&str, Solver)], s: &str, words: &[&str], expected: bool) {
        for (name, solve) in solutions {
            assert_eq!(
                solve(s.to_string(), dict(words)),
                expected,
                "{name}: {s} {words:?}"
            );
        }
    }

    fn check(s: &str, words: &[&str], expected: bool) {
        check_with(&SOLUTIONS, s, words, expected);
    }

    #[test]
    fn leetcode_examples() {
        check("leetcode", &["leet", "code"], true);
        check("applepenapple", &["apple", "pen"], true);
        check("catsandog", &["cats", "dog", "sand", "and", "cat"], false);
    }

    #[test]
    fn small_cases() {
        check("a", &["a"], true);
        check("a", &["b"], false);
        check("ab", &["a", "b"], true);
        check("ab", &["abc"], false);
        check("aaaa", &["aa"], true);
        check("aaa", &["aa"], false);
        check("aaa", &["aa", "a"], true);
    }

    /// Pohlepno uzimanje najduže reči ovde greši.
    #[test]
    fn greedy_fails() {
        check("cars", &["car", "ca", "rs"], true);
        check("aaaaaaa", &["aaaa", "aaa"], true);
        check("goalspecial", &["go", "goal", "goals", "special"], true);
    }

    /// Najveća ograničenja: 300 znakova, 1.000 reči do 20 slova.
    #[test]
    fn largest() {
        let fast = &SOLUTIONS[1..];
        let trap: Vec<String> = (1..=20).map(|k| "a".repeat(k)).collect();
        let trap: Vec<&str> = trap.iter().map(String::as_str).collect();
        check_with(fast, &format!("{}b", "a".repeat(299)), &trap, false);
        check_with(fast, &"a".repeat(300), &trap, true);
        // Reči od 20 slova: z, pa broj k zapisan slovima a do j.
        let mut many: Vec<String> = (0..1_000)
            .map(|k: u32| {
                let digits = format!("{k:019}");
                let letters: String = digits.bytes().map(|d| (d - b'0' + b'a') as char).collect();
                format!("z{letters}")
            })
            .collect();
        many.push("abc".to_string());
        let many: Vec<&str> = many.iter().map(String::as_str).collect();
        check_with(fast, &"abc".repeat(100), &many, true);
        check_with(fast, &format!("{}z", "abc".repeat(99)), &many, false);
    }

    /// Nezavisna provera: svi načini da se postave rezovi među slova.
    #[test]
    fn random_against_all_cuts() {
        let mut seed = 7_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..3_000 {
            let letters = 1 + random(3);
            let count = 1 + random(5);
            let mut word = |most: u64| -> String {
                (0..1 + random(most))
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let mut words: Vec<String> = (0..count).map(|_| word(4)).collect();
            words.sort();
            words.dedup();
            let s = word(12);
            let expected = (0..1_u32 << (s.len() - 1)).any(|cuts| {
                let mut from = 0;
                (1..=s.len())
                    .filter(|&to| to == s.len() || cuts >> (to - 1) & 1 == 1)
                    .all(|to| {
                        let part = &s[std::mem::replace(&mut from, to)..to];
                        words.iter().any(|w| w == part)
                    })
            });
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            check(&s, &words, expected);
        }
    }
}
