//! LeetCode 273: Integer to English Words.
//! https://leetcode.com/problems/integer-to-english-words/
//!
//! Napiši broj od 0 do 2^31 - 1 engleskim rečima, na primer 123 kao
//! "One Hundred Twenty Three": bez "and", bez crtice, svaka reč velikim
//! slovom, i tačno jedan razmak između reči.

pub mod groups_from_left;
pub mod groups_from_right;
pub mod recursive_units;

pub type Solution = fn(i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("recursive_units", recursive_units::number_to_words),
    ("groups_from_right", groups_from_right::number_to_words),
    ("groups_from_left", groups_from_left::number_to_words),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    const ONES: &str = "One Two Three Four Five Six Seven Eight Nine";
    const TEENS: &str = "Ten Eleven Twelve Thirteen Fourteen Fifteen \
                         Sixteen Seventeen Eighteen Nineteen";
    const TENS: &str = "Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety";

    fn place(list: &str, word: Option<&&str>) -> Option<i64> {
        let word = *word?;
        Some(list.split(' ').position(|w| w == word)? as i64)
    }

    /// Uzor u suprotnom smeru: strogo čita reči i vraća broj. Prima samo
    /// ispravan red reči, a dva razmaka daju praznu reč koju ne poznaje.
    fn read(text: &str) -> Option<i64> {
        if text == "Zero" {
            return Some(0);
        }
        let words: Vec<&str> = text.split(' ').collect();
        let (mut at, mut total) = (0, 0);
        for (unit, name) in [
            (1_000_000_000, "Billion"),
            (1_000_000, "Million"),
            (1_000, "Thousand"),
            (1, ""),
        ] {
            let (start, mut group) = (at, 0);
            if words.get(at + 1) == Some(&"Hundred") {
                group += 100 * (1 + place(ONES, words.get(at))?);
                at += 2;
            }
            if let Some(i) = place(TEENS, words.get(at)) {
                group += 10 + i;
                at += 1;
            } else {
                if let Some(i) = place(TENS, words.get(at)) {
                    group += 20 + 10 * i;
                    at += 1;
                }
                if let Some(i) = place(ONES, words.get(at)) {
                    group += 1 + i;
                    at += 1;
                }
            }
            if name.is_empty() {
                total += group;
            } else if group > 0 && words.get(at) == Some(&name) {
                total += group * unit;
                at += 1;
            } else {
                // ovo je bila neka manja grupa: čitaj je ponovo
                at = start;
            }
        }
        (at == words.len() && total > 0).then_some(total)
    }

    fn check_by_reading(num: i32) {
        for (name, solve) in SOLUTIONS {
            let text = solve(num);
            assert_eq!(read(&text), Some(num.into()), "{name}: {num} -> {text:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(123, "One Hundred Twenty Three");
        check(12_345, "Twelve Thousand Three Hundred Forty Five");
        check(
            1_234_567,
            "One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven",
        );
    }

    #[test]
    fn zeros_and_borders() {
        check(0, "Zero");
        check(10, "Ten");
        check(20, "Twenty");
        check(100, "One Hundred");
        check(1_000, "One Thousand");
        check(1_000_000, "One Million");
        check(1_000_010, "One Million Ten");
        check(
            1_000_912_045,
            "One Billion Nine Hundred Twelve Thousand Forty Five",
        );
        check(
            i32::MAX,
            "Two Billion One Hundred Forty Seven Million Four Hundred \
             Eighty Three Thousand Six Hundred Forty Seven",
        );
    }

    #[test]
    fn reader_is_strict() {
        for text in [
            "",
            "One  Two",
            "One Million Thousand",
            "Twenty Zero",
            "Twenty Ten",
            "One Thousand One Million",
            "Forty Five ",
        ] {
            assert_eq!(read(text), None, "{text:?}");
        }
    }

    /// Svaka grupa sa svakom vrednošću, sama i pored drugih.
    #[test]
    fn every_group() {
        (0..20_000).for_each(check_by_reading);
        for group in 1..1_000 {
            for rest in [0, 7, 999] {
                check_by_reading(group * 1_000 + rest);
                check_by_reading(group * 1_000_000 + rest);
                check_by_reading(1_000_000_000 + group * 1_000_000 + rest * 1_000);
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..30_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            // jednako često svaki broj bitova, a nekad i cela grupa nula
            let num = (state >> 33) as i32 >> (state % 31);
            check_by_reading(num);
            check_by_reading(num / 1_000_000 * 1_000_000 + num % 1_000);
        }
    }

    /// Najduži odgovor: po najduža grupa na svakom mestu.
    #[test]
    fn longest_answer() {
        let solve = groups_from_left::number_to_words;
        let longest = |limit: i32| (1..limit).map(|n| solve(n).len()).max().unwrap();
        // milijardi je najviše dve, a uz dve ide najviše 147 miliona
        let names = " Billion ".len() + " Million ".len() + " Thousand ".len();
        assert_eq!(longest(3) + 3 * longest(1_000) + names, 112);
        assert_eq!(solve(1_373_373_373).len(), 112);
    }
}
