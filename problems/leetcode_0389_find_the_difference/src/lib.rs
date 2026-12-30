//! LeetCode 389: Find the Difference.
//! https://leetcode.com/problems/find-the-difference/
//!
//! Tekst t su ispremeštana slova teksta s i još jedno dodato slovo; nađi
//! njega. Tekst s ima od 0 do 1000 malih engleskih slova, a t tačno jedno
//! više.

pub mod letter_counts;
pub mod sorting;
pub mod sums;
pub mod xor;

pub type Solution = fn(String, String) -> char;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("sorting", sorting::find_the_difference),
    ("letter_counts", letter_counts::find_the_difference),
    ("sums", sums::find_the_difference),
    ("xor", xor::find_the_difference),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, t: &str, expected: char) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), t.to_string());
            assert_eq!(got, expected, "{name}: {s} {t}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("abcd", "abcde", 'e');
        check("", "y", 'y');
    }

    #[test]
    fn borders() {
        check("", "a", 'a');
        check("a", "aa", 'a');
        check("a", "ba", 'b');
        check("b", "ab", 'a');
        check("z", "zz", 'z');
        // dodato je jedno od postojećih slova, pa ga skup ne bi video
        check("oko", "kooo", 'o');
        check("aabb", "babab", 'b');
        // dodato je najmanje, odnosno najveće slovo
        check("bcd", "dcab", 'a');
        check("bcd", "zdcb", 'z');
    }

    /// Uzor je slovo koje je test sam dodao.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        let mut old = 0;
        for round in 0..40_000 {
            let n = if round % 400 == 0 { 1_000 } else { below(12) };
            let letters = 1 + below(26);
            let s: String = (0..n)
                .map(|_| char::from(b'a' + below(letters) as u8))
                .collect();
            let added = char::from(b'a' + below(letters) as u8);
            old += usize::from(s.contains(added));
            let mut t: Vec<char> = s.chars().chain([added]).collect();
            for i in (1..=n).rev() {
                t.swap(i, below(i + 1));
            }
            check(&s, &t.into_iter().collect::<String>(), added);
        }
        assert!((5_000..35_000).contains(&old), "{old}");
    }

    #[test]
    fn longest() {
        let s = "z".repeat(1_000);
        check(&s, &format!("{s}z"), 'z');
        check(&s, &format!("a{s}"), 'a');
        check(&"a".repeat(1_000), &format!("{}z", "a".repeat(1_000)), 'z');
    }
}
