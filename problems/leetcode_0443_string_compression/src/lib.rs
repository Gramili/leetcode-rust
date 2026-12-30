//! LeetCode 443: String Compression.
//! https://leetcode.com/problems/string-compression/
//!
//! Svaku grupu istih susednih znakova zameni znakom i dužinom grupe, a grupu
//! od jednog znaka samo znakom. Zapis mora da završi u istom nizu, od
//! početka, a vraća se njegova dužina. Niz ima od 1 do 2000 znakova: slova,
//! cifre i simbole. Dodatna memorija treba da bude stalna.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod new_text;
pub mod read_write;
pub mod splice;

pub type Solver = fn(&mut Vec<char>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("splice", splice::compress),
    ("new_text", new_text::compress),
    ("read_write", read_write::compress),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Niz iza vraćene dužine nije bitan, pa se poredi samo ono ispred.
    fn check(text: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let mut chars: Vec<char> = text.chars().collect();
            let len = solve(&mut chars) as usize;
            let got: String = chars[..len].iter().collect();
            assert_eq!(got, expected, "{name}: {text:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("aabbccc", "a2b2c3");
        check("a", "a");
        check("abbbbbbbbbbbb", "ab12");
    }

    #[test]
    fn single_characters_have_no_number() {
        check("abc", "abc");
        check("aab", "a2b");
        check("abb", "ab2");
        // isti znak u dve grupe: svaka se piše za sebe
        check("aabaa", "a2ba2");
        check("aA", "aA");
    }

    /// Znak sme da bude i cifra; zapis tada ne može jednoznačno da se vrati.
    #[test]
    fn digits_and_symbols() {
        check("11", "12");
        check("a11", "a12");
        check(&"a".repeat(12), "a12");
        check("##  !", "#2 2!");
    }

    /// Svaka dužina grupe koju zadatak dozvoljava, i kad je sama i kad iza
    /// nje ima još znakova.
    #[test]
    fn every_run_length() {
        for run in 1..=2_000 {
            let number = if run == 1 {
                String::new()
            } else {
                run.to_string()
            };
            check(&"x".repeat(run), &format!("x{number}"));
            if run < 2_000 {
                let text = format!("{}y", "x".repeat(run));
                check(&text, &format!("x{number}y"));
            }
        }
    }

    #[test]
    fn largest_without_saving() {
        let text = "ab".repeat(1_000);
        check(&text, &text);
        check(&"aabb".repeat(500), &"a2b2".repeat(500));
    }

    /// Uzor je napisan drugačije: pamti samo poslednji znak i brojač.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as usize
        };
        for _ in 0..20_000 {
            let longest = [1, 3, 12, 120][below(4)];
            let mut text = String::new();
            for _ in 0..1 + below(12) {
                let letter = ['a', 'b', '7'][below(3)];
                text.extend(std::iter::repeat_n(letter, 1 + below(longest)));
            }
            let mut expected = String::new();
            let (mut last, mut count) = (None, 0);
            for c in text.chars().map(Some).chain([None]) {
                if c == last {
                    count += 1;
                    continue;
                }
                expected.extend(last);
                if count > 1 {
                    expected += &count.to_string();
                }
                (last, count) = (c, 1);
            }
            check(&text, &expected);
        }
    }
}
