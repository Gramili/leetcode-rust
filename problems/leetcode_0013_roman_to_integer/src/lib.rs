//! LeetCode 13: Roman to Integer.
//! https://leetcode.com/problems/roman-to-integer/
//!
//! Dat je ispravan rimski broj između 1 i 3999. Vrati njegovu vrednost.

pub mod from_the_right;
pub mod greedy_prefix;
pub mod map_lookahead;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("greedy_prefix", greedy_prefix::roman_to_int),
    ("map_lookahead", map_lookahead::roman_to_int),
    ("from_the_right", from_the_right::roman_to_int),
];

/// Pravi rimski zapis, za testove i merenje. Piše se zasebno, preko
/// skraćivanja niza slova I, da ne bi ponovilo grešku nekog rešenja.
pub fn roman_from(num: usize) -> String {
    let mut roman = "I".repeat(num);
    for (long, short) in [
        ("IIIII", "V"),
        ("VV", "X"),
        ("XXXXX", "L"),
        ("LL", "C"),
        ("CCCCC", "D"),
        ("DD", "M"),
        ("DCCCC", "CM"),
        ("CCCC", "CD"),
        ("LXXXX", "XC"),
        ("XXXX", "XL"),
        ("VIIII", "IX"),
        ("IIII", "IV"),
    ] {
        roman = roman.replace(long, short);
    }
    roman
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("III", 3);
        check("LVIII", 58);
        check("MCMXCIV", 1994);
    }

    #[test]
    fn single_letters() {
        for (s, value) in [
            ("I", 1),
            ("V", 5),
            ("X", 10),
            ("L", 50),
            ("C", 100),
            ("D", 500),
            ("M", 1000),
        ] {
            check(s, value);
        }
    }

    /// Svih šest parova sa oduzimanjem, i isti znakovi u obrnutom redu.
    #[test]
    fn order_decides_between_adding_and_subtracting() {
        check("IV", 4);
        check("VI", 6);
        check("IX", 9);
        check("XI", 11);
        check("XL", 40);
        check("LX", 60);
        check("XC", 90);
        check("CX", 110);
        check("CD", 400);
        check("DC", 600);
        check("CM", 900);
        check("MC", 1100);
    }

    /// Slovo posle para je manje od onoga ispred njega, ali se sabira.
    #[test]
    fn letters_around_a_pair() {
        check("XIX", 19);
        check("XCIX", 99);
        check("CXCIV", 194);
    }

    #[test]
    fn limits() {
        check("MMMDCCCLXXXVIII", 3888); // najduži, 15 slova
        check("MMMCMXCIX", 3999);
    }

    #[test]
    fn all_numbers() {
        for num in 1..=3999 {
            check(&roman_from(num), num as i32);
        }
    }
}
