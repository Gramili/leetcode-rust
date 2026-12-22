//! LeetCode 12: Integer to Roman.
//! https://leetcode.com/problems/integer-to-roman/
//!
//! Dat je ceo broj od 1 do 3999. Vrati njegov zapis rimskim brojevima.

pub mod digit_rule;
pub mod greedy;
pub mod place_table;

pub type Solver = fn(i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("greedy", greedy::int_to_roman),
    ("digit_rule", digit_rule::int_to_roman),
    ("place_table", place_table::int_to_roman),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3749, "MMMDCCXLIX");
        check(58, "LVIII");
        check(1994, "MCMXCIV");
    }

    #[test]
    fn every_digit_in_every_place() {
        for (num, roman) in [
            (1, "I"),
            (2, "II"),
            (3, "III"),
            (4, "IV"),
            (5, "V"),
            (6, "VI"),
            (7, "VII"),
            (8, "VIII"),
            (9, "IX"),
            (10, "X"),
            (40, "XL"),
            (50, "L"),
            (90, "XC"),
            (100, "C"),
            (400, "CD"),
            (500, "D"),
            (900, "CM"),
            (1000, "M"),
            (3000, "MMM"),
        ] {
            check(num, roman);
        }
    }

    /// Oduzimanje važi samo unutar jednog mesta: 49 nije IL, a 999 nije IM.
    #[test]
    fn no_shortcuts_across_places() {
        check(49, "XLIX");
        check(99, "XCIX");
        check(999, "CMXCIX");
    }

    #[test]
    fn zeros_are_skipped() {
        check(1001, "MI");
        check(2020, "MMXX");
        check(3000, "MMM");
    }

    #[test]
    fn limits() {
        check(3888, "MMMDCCCLXXXVIII"); // najduži zapis, 15 slova
        check(3999, "MMMCMXCIX");
    }

    /// Nezavisan račun za sve dozvoljene brojeve: napiši toliko puta I,
    /// pa skraćuj po pravilima dok god može.
    #[test]
    fn all_numbers_match_the_rewriting_rules() {
        for num in 1..=3999 {
            let mut roman = "I".repeat(num as usize);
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
            check(num, &roman);
        }
    }
}
