//! LeetCode 22: Generate Parentheses.
//! https://leetcode.com/problems/generate-parentheses/
//!
//! Vrati sve ispravne zapise sa tačno n parova zagrada, bilo kojim redom.

pub mod backtracking;
pub mod brute_force;
pub mod by_first_pair;
pub mod next_in_order;

pub type Solver = fn(i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::generate_parenthesis),
    ("by_first_pair", by_first_pair::generate_parenthesis),
    ("next_in_order", next_in_order::generate_parenthesis),
    ("backtracking", backtracking::generate_parenthesis),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn sorted(mut words: Vec<String>) -> Vec<String> {
        words.sort_unstable();
        words
    }

    /// Redosled nije propisan, pa se porede sortirani spiskovi.
    fn check(n: i32, expected: &[&str]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(n)), expected, "{name}: n={n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, &["((()))", "(()())", "(())()", "()(())", "()()()"]);
        check(1, &["()"]);
    }

    #[test]
    fn two_pairs() {
        check(2, &["(())", "()()"]);
    }

    /// Broj zapisa je Katalanov broj: C(0) = 1, a zatim
    /// C(n) = C(n - 1) · 2(2n - 1) / (n + 1).
    #[test]
    fn count_is_catalan_number() {
        for (name, solve) in SOLUTIONS {
            let mut catalan = 1;
            for n in 1..=8 {
                catalan = catalan * 2 * (2 * n - 1) / (n + 1);
                assert_eq!(solve(n as i32).len(), catalan, "{name}: n={n}");
            }
        }
    }

    /// Zajedno sa brojem zapisa ovo je potpun dokaz: svi su ispravni, svi
    /// različiti, a ima ih tačno koliko treba.
    #[test]
    fn every_word_is_valid_and_unique() {
        for (name, solve) in SOLUTIONS {
            for n in 1..=8 {
                let words = solve(n);
                for word in &words {
                    assert_eq!(word.len(), 2 * n as usize, "{name}: {word}");
                    // Brisanje susednih parova na kraju ostavlja prazno.
                    let mut rest = word.clone();
                    while rest.contains("()") {
                        rest = rest.replace("()", "");
                    }
                    assert_eq!(rest, "", "{name}: {word}");
                }
                let unique: HashSet<_> = words.iter().collect();
                assert_eq!(unique.len(), words.len(), "{name}: n={n}");
            }
        }
    }
}
