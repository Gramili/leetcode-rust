//! LeetCode 140: Word Break II.
//! https://leetcode.com/problems/word-break-ii/
//!
//! Ubaci razmake u tekst tako da svaki deo bude reč iz rečnika, i vrati
//! sve takve rečenice, bilo kojim redom.

pub mod backtracking;
pub mod memo;
pub mod prefix_links;
pub mod pruned;

pub type Solver = fn(String, Vec<String>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("backtracking", backtracking::word_break),
    ("memo", memo::word_break),
    ("pruned", pruned::word_break),
    ("prefix_links", prefix_links::word_break),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn dict(words: &[&str]) -> Vec<String> {
        words.iter().map(|w| w.to_string()).collect()
    }

    fn sorted(mut v: Vec<String>) -> Vec<String> {
        v.sort();
        v
    }

    fn check_with(solutions: &[(&str, Solver)], s: &str, words: &[&str], expected: &[&str]) {
        let expected = sorted(dict(expected));
        for (name, solve) in solutions {
            let got = sorted(solve(s.to_string(), dict(words)));
            assert_eq!(got, expected, "{name}: {s} {words:?}");
        }
    }

    fn check(s: &str, words: &[&str], expected: &[&str]) {
        check_with(&SOLUTIONS, s, words, expected);
    }

    #[test]
    fn leetcode_examples() {
        check(
            "catsanddog",
            &["cat", "cats", "and", "sand", "dog"],
            &["cats and dog", "cat sand dog"],
        );
        check(
            "pineapplepenapple",
            &["apple", "pen", "applepen", "pine", "pineapple"],
            &[
                "pine apple pen apple",
                "pineapple pen apple",
                "pine applepen apple",
            ],
        );
        check("catsandog", &["cats", "dog", "sand", "and", "cat"], &[]);
    }

    #[test]
    fn small_cases() {
        check("a", &["a"], &["a"]);
        check("a", &["b"], &[]);
        check("aa", &["a", "aa"], &["a a", "aa"]);
        check("aaa", &["a", "aa"], &["a a a", "a aa", "aa a"]);
        check("ab", &["a"], &[]);
    }

    /// Slepa ulica: „an“ je reč, ali iza nje ne ostaje ništa korisno.
    #[test]
    fn dead_end() {
        check(
            "catsanddog",
            &["cat", "cats", "and", "sand", "dog", "an"],
            &["cats and dog", "cat sand dog"],
        );
    }

    /// Najveća ograničenja: 20 znakova, reči do 10 slova.
    #[test]
    fn largest() {
        let trap: Vec<String> = (1..=10).map(|k| "a".repeat(k)).collect();
        let trap: Vec<&str> = trap.iter().map(String::as_str).collect();
        check(&format!("{}b", "a".repeat(19)), &trap, &[]);
        // Same jedinice „a“ i „aa“: Fibonačijev broj rečenica.
        for solve in SOLUTIONS.map(|(_, f)| f) {
            let got = solve("a".repeat(20), dict(&["a", "aa"]));
            assert_eq!(got.len(), 10_946);
            assert!(
                got.iter()
                    .all(|line| line.replace(' ', "") == "a".repeat(20))
            );
        }
    }

    /// Nezavisna provera: svi načini da se postave rezovi među slova.
    #[test]
    fn random_against_all_cuts() {
        let mut seed = 11_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..2_000 {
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
            let expected: Vec<String> = (0..1_u32 << (s.len() - 1))
                .filter_map(|cuts| {
                    let mut from = 0;
                    let parts: Vec<&str> = (1..=s.len())
                        .filter(|&to| to == s.len() || cuts >> (to - 1) & 1 == 1)
                        .map(|to| &s[std::mem::replace(&mut from, to)..to])
                        .collect();
                    parts
                        .iter()
                        .all(|p| words.iter().any(|w| w == p))
                        .then(|| parts.join(" "))
                })
                .collect();
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            let expected: Vec<&str> = expected.iter().map(String::as_str).collect();
            check(&s, &words, &expected);
        }
    }
}
