//! LeetCode 20: Valid Parentheses.
//! https://leetcode.com/problems/valid-parentheses/
//!
//! Tekst sadrži samo zagrade `()[]{}`. Da li se svaka otvorena zatvara
//! istom vrstom i pravilnim redom?

pub mod in_place;
pub mod recursive;
pub mod remove_pairs;
pub mod stack;

pub type Solver = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("remove_pairs", remove_pairs::is_valid),
    ("recursive", recursive::is_valid),
    ("stack", stack::is_valid),
    ("in_place", in_place::is_valid),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("()", true);
        check("()[]{}", true);
        check("(]", false);
        check("([])", true);
        check("([)]", false);
    }

    /// Tri različita razloga za neuspeh: višak otvorenih, višak zatvorenih
    /// i ispravan broj, ali pogrešan red.
    #[test]
    fn three_ways_to_fail() {
        check("((", false);
        check("(()", false);
        check("))", false);
        check("())", false);
        check("[(])", false);
        check("){", false);
        check("(", false);
        check("}", false);
    }

    /// Sve ispravne zapise do osam znakova gradi po definiciji: prazan
    /// tekst, zapis u zagradama i dva zapisa jedan za drugim. Svi ostali
    /// tekstovi iste dužine moraju da budu neispravni.
    #[test]
    fn every_text_up_to_eight_characters() {
        let mut valid: Vec<HashSet<String>> = vec![HashSet::from([String::new()])];
        for pairs in 1..=4 {
            let mut texts = HashSet::new();
            for inside in 0..pairs {
                for a in &valid[inside] {
                    for b in &valid[pairs - 1 - inside] {
                        for (open, close) in [('(', ')'), ('[', ']'), ('{', '}')] {
                            texts.insert(format!("{open}{a}{close}{b}"));
                        }
                    }
                }
            }
            valid.push(texts);
        }
        for length in 1..=8_usize {
            for mut code in 0..6_usize.pow(length as u32) {
                let text: String = (0..length)
                    .map(|_| {
                        let c = b"()[]{}"[code % 6];
                        code /= 6;
                        char::from(c)
                    })
                    .collect();
                let expected = length % 2 == 0 && valid[length / 2].contains(&text);
                // Za najduže je dovoljan uzorak neispravnih.
                if length < 8 || expected || text.starts_with("([{") {
                    check(&text, expected);
                }
            }
        }
    }

    /// Gornja granica zadatka: 10.000 znakova, sve jedno u drugom.
    #[test]
    fn longest_input() {
        check(&format!("{}{}", "[".repeat(5_000), "]".repeat(5_000)), true);
        check(&"(){}".repeat(2_500), true);
        check(&"(".repeat(10_000), false);
        check(
            &format!("{}{}", "(".repeat(5_000), "]".repeat(5_000)),
            false,
        );
    }
}
