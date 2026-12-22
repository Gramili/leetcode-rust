//! LeetCode 205: Isomorphic Strings.
//! https://leetcode.com/problems/isomorphic-strings/
//!
//! Može li se s pretvoriti u t zamenom slova, tako da isto slovo uvek
//! dobije istu zamenu, a dva različita slova nikad istu.

pub mod all_pairs;
pub mod canonical;
pub mod last_seen;
pub mod mapping;

pub type Solver = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("all_pairs", all_pairs::is_isomorphic),
    ("canonical", canonical::is_isomorphic),
    ("last_seen", last_seen::is_isomorphic),
    ("mapping", mapping::is_isomorphic),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn run(s: &str, t: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), t.to_string());
            assert_eq!(got, expected, "{name}: {s:?} {t:?}");
        }
    }

    /// Nezavisno od rešenja: različitih parova ima tačno koliko i različitih
    /// slova u s i u t. Svako slovo je tada u samo jednom paru.
    fn expected(s: &str, t: &str) -> bool {
        let pairs: HashSet<_> = s.bytes().zip(t.bytes()).collect();
        let letters = |word: &str| word.bytes().collect::<HashSet<_>>().len();
        pairs.len() == letters(s) && pairs.len() == letters(t)
    }

    #[test]
    fn leetcode_examples() {
        run("egg", "add", true);
        run("foo", "bar", false);
        run("paper", "title", true);
    }

    /// Dva slova iz s dobijaju istu zamenu: vidi se samo iz drugog smera.
    #[test]
    fn both_directions() {
        for (s, t) in [("badc", "baba"), ("lopov", "kajak"), ("ab", "aa")] {
            run(s, t, false);
            run(t, s, false);
        }
    }

    #[test]
    fn edge_cases() {
        run("a", "a", true);
        run("a", "z", true);
        run("ab", "ba", true);
        run("papir", "tetak", true);
        // Dozvoljen je svaki ASCII znak, pa i onaj sa kodom nula.
        run("ab", "\0\0", false);
        run("aa", "\0x", false);
        run("aba", "\0x\0", true);
        run("a b!", "1~2\x7f", true);
    }

    /// Sve reči do pet slova nad azbukom od tri, svaka sa svakom.
    #[test]
    fn every_short_pair() {
        for n in 1..=5 {
            let words: Vec<String> = (0..3usize.pow(n))
                .map(|mut code| {
                    (0..n)
                        .map(|_| {
                            let letter = b'a' + (code % 3) as u8;
                            code /= 3;
                            char::from(letter)
                        })
                        .collect()
                })
                .collect();
            for s in &words {
                for t in &words {
                    run(s, t, expected(s, t));
                }
            }
        }
    }

    /// Najveća dužina; greška je tek na poslednjem mestu.
    #[test]
    fn longest_words() {
        let s: String = (0..50_000u32).map(|i| char::from(i as u8 % 128)).collect();
        let t: String = (0..50_000u32)
            .map(|i| char::from(127 - i as u8 % 128))
            .collect();
        let mut broken = t.clone();
        let last = if broken.pop() == Some('a') { 'b' } else { 'a' };
        broken.push(last);
        // Gruba sila je ovde prespora za test.
        for (name, solve) in &SOLUTIONS[1..] {
            assert!(solve(s.clone(), t.clone()), "{name}");
            assert!(!solve(s.clone(), broken.clone()), "{name}");
        }
    }
}
