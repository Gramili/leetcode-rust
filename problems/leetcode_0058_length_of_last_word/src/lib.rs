//! LeetCode 58: Length of Last Word.
//! https://leetcode.com/problems/length-of-last-word/
//!
//! Tekst se sastoji od reči i razmaka. Vrati dužinu poslednje reči. Razmaka
//! može da bude i iza nje, a bar jedna reč uvek postoji.

pub mod all_words;
pub mod backward_count;
pub mod cut_and_find;
pub mod forward_count;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("all_words", all_words::length_of_last_word),
    ("forward_count", forward_count::length_of_last_word),
    ("backward_count", backward_count::length_of_last_word),
    ("cut_and_find", cut_and_find::length_of_last_word),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("Hello World", 5);
        check("   fly me   to   the moon  ", 4);
        check("luffy is still joyboy", 6);
    }

    #[test]
    fn one_word() {
        check("a", 1);
        check("word", 4);
        check("  word", 4);
        check("word   ", 4);
    }

    #[test]
    fn long_text() {
        check(&"a".repeat(10_000), 10_000);
        check(&format!("{}{}", "ab ".repeat(3_000), " ".repeat(1_000)), 2);
    }

    /// Svaki raspored slova i razmaka do 12 znakova.
    #[test]
    fn every_short_text() {
        for len in 1..=12 {
            for code in 1..1_u32 << len {
                let letter = |i: u32| if code >> i & 1 == 1 { 'x' } else { ' ' };
                let s: String = (0..len).map(letter).collect();
                let last = s.split(' ').rfind(|word| !word.is_empty());
                check(&s, last.unwrap().len() as i32);
            }
        }
    }
}
