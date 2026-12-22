//! LeetCode 17: Letter Combinations of a Phone Number.
//! https://leetcode.com/problems/letter-combinations-of-a-phone-number/
//!
//! Dat je tekst od cifara 2 do 9. Vrati sve reči koje mogu da se otkucaju
//! tim ciframa na tasterima telefona. Redosled reči nije bitan.

pub mod backtracking;
pub mod counting;
pub mod row_by_row;

pub type Solver = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("row_by_row", row_by_row::letter_combinations),
    ("counting", counting::letter_combinations),
    ("backtracking", backtracking::letter_combinations),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled nije propisan, pa se porede sortirani spiskovi.
    fn check(digits: &str, expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(digits.to_string());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {digits:?}");
        }
    }

    /// Nezavisno: od svih mogućih reči ostavi one koje se kucaju kao ulaz.
    fn by_filtering(digits: &str) -> Vec<String> {
        let digit_of = |letter: u8| match letter {
            b'a'..=b'c' => b'2',
            b'd'..=b'f' => b'3',
            b'g'..=b'i' => b'4',
            b'j'..=b'l' => b'5',
            b'm'..=b'o' => b'6',
            b'p'..=b's' => b'7',
            b't'..=b'v' => b'8',
            _ => b'9',
        };
        (0..26_usize.pow(digits.len() as u32))
            .map(|mut code| {
                let mut word = String::new();
                for _ in 0..digits.len() {
                    word.push(char::from(b'a' + (code % 26) as u8));
                    code /= 26;
                }
                word
            })
            .filter(|word| word.bytes().map(digit_of).eq(digits.bytes()))
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            "23",
            &["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"],
        );
        check("2", &["a", "b", "c"]);
    }

    /// Sadašnji opis garantuje bar jednu cifru. Raniji je dozvoljavao i
    /// prazan ulaz, sa praznim spiskom kao odgovorom.
    #[test]
    fn no_digits_give_no_words() {
        check("", &[]);
    }

    #[test]
    fn four_letters_and_repeated_digit() {
        check("9", &["w", "x", "y", "z"]);
        check(
            "22",
            &["aa", "ab", "ac", "ba", "bb", "bc", "ca", "cb", "cc"],
        );
    }

    #[test]
    fn longest_input_has_all_words_once() {
        for (name, solve) in SOLUTIONS {
            let mut words = solve("7979".to_string());
            assert_eq!(words.len(), 256, "{name}");
            words.sort_unstable();
            words.dedup();
            assert_eq!(words.len(), 256, "{name}");
        }
    }

    /// Svi ulazi do tri cifre, uz proveru po definiciji.
    #[test]
    fn all_short_inputs_match_definition() {
        for number in (2..=9).chain(22..=99).chain(222..=999) {
            let digits = number.to_string();
            if digits.bytes().all(|d| d >= b'2') && number % 7 < 3 {
                let expected = by_filtering(&digits);
                let expected: Vec<&str> = expected.iter().map(String::as_str).collect();
                check(&digits, &expected);
            }
        }
    }
}
