//! LeetCode 186: Reverse Words in a String II.
//! https://leetcode.com/problems/reverse-words-in-a-string-ii/
//!
//! Dat je niz znakova sa rečima razdvojenim jednim razmakom, bez razmaka
//! na krajevima. Obrni redosled reči u samom nizu, bez drugog niza.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod second_array;
pub mod two_reversals;
pub mod word_to_front;

pub type Solver = fn(&mut Vec<char>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("second_array", second_array::reverse_words),
    ("word_to_front", word_to_front::reverse_words),
    ("two_reversals", two_reversals::reverse_words),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(text: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let mut s: Vec<char> = text.chars().collect();
            solve(&mut s);
            assert_eq!(String::from_iter(s), expected, "{name}: {text:?}");
        }
    }

    /// Prost uzor: reči u spisak, spisak obrnut, pa spojen razmakom.
    fn reference(text: &str) -> String {
        let words: Vec<&str> = text.split(' ').rev().collect();
        words.join(" ")
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }

        fn text(&mut self, words: u64, longest: u64) -> String {
            let words: Vec<String> = (0..1 + self.below(words))
                .map(|_| {
                    (0..1 + self.below(longest))
                        .map(|_| (b'a' + self.below(26) as u8) as char)
                        .collect()
                })
                .collect();
            words.join(" ")
        }
    }

    #[test]
    fn leetcode_examples() {
        check("the sky is blue", "blue is sky the");
        check("a", "a");
    }

    #[test]
    fn one_word_and_equal_lengths() {
        check("jedna", "jedna");
        check("ab cd", "cd ab");
        check("a b c d", "d c b a");
        check("isto isto", "isto isto");
        check("a duga b", "b duga a");
    }

    /// Svaki raspored slova i razmaka do 12 znakova koji zadatak dozvoljava.
    #[test]
    fn every_short_text() {
        for len in 1..=12u32 {
            for spaces in 0..1u32 << len {
                // svako slovo je drugačije, pa se vidi i greška unutar reči
                let text: String = (0..len)
                    .map(|i| match spaces >> i & 1 {
                        1 => ' ',
                        _ => (b'a' + i as u8) as char,
                    })
                    .collect();
                if text.split(' ').all(|word| !word.is_empty()) {
                    check(&text, &reference(&text));
                }
            }
        }
    }

    #[test]
    fn random_against_reference() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..2_000 {
            let text = random.text(30, 12);
            check(&text, &reference(&text));
        }
    }

    /// Dvaput obrnut redosled reči je polazni tekst.
    #[test]
    fn twice_gives_the_original() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..500 {
            let text = random.text(20, 9);
            for (name, solve) in SOLUTIONS {
                let mut s: Vec<char> = text.chars().collect();
                solve(&mut s);
                solve(&mut s);
                assert_eq!(String::from_iter(s), text, "{name}");
            }
        }
    }

    #[test]
    fn largest_inputs() {
        // 100.000 znakova: jedna reč, pa dve nejednake, pa obične reči
        let one = "z".repeat(100_000);
        check(&one, &one);
        let two = format!("{} {}", "a".repeat(99_998), "b");
        check(&two, &reference(&two));
        let many: Vec<String> = (0..10_000).map(|i| format!("{:09}", i * 7)).collect();
        let many = many.join(" ");
        assert_eq!(many.len(), 99_999);
        check(&many, &reference(&many));
    }
}
