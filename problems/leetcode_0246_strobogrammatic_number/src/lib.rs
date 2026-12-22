//! LeetCode 246: Strobogrammatic Number.
//! https://leetcode.com/problems/strobogrammatic-number/
//!
//! Da li se broj, dat kao tekst, vidi isto kad se list okrene naopačke.
//! Tekst ima od 1 do 50 cifara, bez vodećih nula (osim samog broja 0).

pub mod rotated_copy;
pub mod two_ends;

pub type Solution = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 2] = [
    ("rotated_copy", rotated_copy::is_strobogrammatic),
    ("two_ends", two_ends::is_strobogrammatic),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num.to_string()), expected, "{name}: {num}");
        }
    }

    /// Uzor za male brojeve, samo računom: skida cifre zdesna i odmah ih,
    /// okrenute, dodaje na drugi broj.
    fn expected(number: u64) -> bool {
        let (mut rest, mut turned) = (number, 0);
        loop {
            let digit = match rest % 10 {
                6 => 9,
                9 => 6,
                same @ (0 | 1 | 8) => same,
                _ => return false,
            };
            turned = turned * 10 + digit;
            rest /= 10;
            if rest == 0 {
                return turned == number;
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check("69", true);
        check("88", true);
        check("962", false);
        check("1", true);
    }

    /// Sama cifra je sebi par, pa 6 i 9 ne prolaze.
    #[test]
    fn one_digit() {
        for (digit, answer) in [
            ("0", true),
            ("1", true),
            ("2", false),
            ("3", false),
            ("4", false),
            ("5", false),
            ("6", false),
            ("7", false),
            ("8", true),
            ("9", false),
        ] {
            check(digit, answer);
        }
    }

    #[test]
    fn traps() {
        // palindromi koji to naopačke nisu
        check("66", false);
        check("161", false);
        check("12021", false);
        // spoljni parovi su dobri, a sredina nije
        check("16691", false);
        check("16891", true);
        check("669", false);
        check("609", true);
        check("10", false);
        check("1680891", true);
    }

    #[test]
    fn every_small() {
        for number in 0..200_000 {
            check(&number.to_string(), expected(number));
        }
    }

    /// Najviše 50 cifara: ispravan broj, pa isti sa jednom pokvarenom.
    #[test]
    fn longest() {
        let half = "1689018689106891680961908";
        let back: String = half
            .chars()
            .rev()
            .map(|c| match c {
                '6' => '9',
                '9' => '6',
                same => same,
            })
            .collect();
        let whole = format!("{half}{back}");
        assert_eq!(whole.len(), 50);
        check(&whole, true);
        for i in 0..50 {
            let mut broken = whole.clone().into_bytes();
            broken[i] = if broken[i] == b'1' { b'8' } else { b'1' };
            check(&String::from_utf8(broken).unwrap(), false);
        }
    }

    /// Slučajni tekstovi do 50 cifara, pola od njih ispravno sastavljeno.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as usize
        };
        let turn = |d: u8| match d {
            b'6' => b'9',
            b'9' => b'6',
            same => same,
        };
        for round in 0..50_000 {
            let n = 1 + below(50);
            let mut digits: Vec<u8> = (0..n).map(|_| b"01689"[below(5)]).collect();
            if round % 2 == 0 {
                for i in 0..n / 2 {
                    digits[n - 1 - i] = turn(digits[i]);
                }
            }
            let answer = (0..n).all(|i| turn(digits[i]) == digits[n - 1 - i]);
            check(&String::from_utf8(digits).unwrap(), answer);
        }
    }
}
