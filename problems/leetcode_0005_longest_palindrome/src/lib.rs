//! LeetCode 5: Longest Palindromic Substring.
//! https://leetcode.com/problems/longest-palindromic-substring/
//!
//! Dat je tekst `s`. Vrati njegovu najdužu podnisku koja je palindrom.
//! Ako ih ima više iste dužine, prihvata se bilo koja.

pub mod brute_force;
pub mod dp_table;
pub mod expand_center;
pub mod manacher;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::longest_palindrome),
    ("dp_table", dp_table::longest_palindrome),
    ("expand_center", expand_center::longest_palindrome),
    ("manacher", manacher::longest_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Odgovor ne mora da bude određena podniska, nego bilo koja najduža.
    /// Zato se proverava: deo je teksta, palindrom je i ima traženu dužinu.
    fn check(s: &str, length: usize) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string());
            assert!(s.contains(&got), "{name}: {got:?} nije deo {s:?}");
            assert!(
                got.bytes().eq(got.bytes().rev()),
                "{name}: {s:?} -> {got:?}"
            );
            assert_eq!(got.len(), length, "{name}: {s:?} -> {got:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("babad", 3);
        check("cbbd", 2);
    }

    #[test]
    fn even_palindrome_beats_earlier_odd_one() {
        check("anabba", 4);
    }

    #[test]
    fn edges() {
        check("a", 1);
        check("ab", 1);
        check("aa", 2);
        check("xabba", 4); // na kraju
        check("abbax", 4); // na početku
        check("Aa", 1); // velika i mala slova se razlikuju
        check("a1b2b1a", 7);
    }

    /// Gornja granica zadatka, u dva krajnja oblika.
    #[test]
    fn thousand_letters() {
        check(&"a".repeat(1000), 1000);
        let halves = format!("{}bc{}", "a".repeat(499), "a".repeat(499));
        check(&halves, 499);
    }

    /// Svi tekstovi od slova a, b i c do dužine 8, uz nezavisno računanje:
    /// za svaki početak i kraj obrni deo i uporedi.
    #[test]
    fn all_short_texts() {
        for len in 1..=8 {
            for code in 0..3_usize.pow(len) {
                let text: String = (0..len)
                    .map(|k| ["a", "b", "c"][code / 3_usize.pow(k) % 3])
                    .collect();
                let mut longest = 0;
                for i in 0..text.len() {
                    for j in i + 1..=text.len() {
                        let part = &text[i..j];
                        let reversed: String = part.chars().rev().collect();
                        if part == reversed {
                            longest = longest.max(j - i);
                        }
                    }
                }
                check(&text, longest);
            }
        }
    }
}
