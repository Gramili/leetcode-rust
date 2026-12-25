//! LeetCode 306: Additive Number.
//! https://leetcode.com/problems/additive-number/
//!
//! Da li cifre mogu da se iseku na bar tri broja tako da je svaki, od
//! trećeg nadalje, zbir prethodna dva? Cifara je od 1 do 35, a broj ne sme
//! da počne suvišnom nulom.

pub mod backtracking;
pub mod compare_in_place;
pub mod prefix_values;
pub mod text_addition;

pub type Solution = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("backtracking", backtracking::is_additive_number),
    ("text_addition", text_addition::is_additive_number),
    ("compare_in_place", compare_in_place::is_additive_number),
    ("prefix_values", prefix_values::is_additive_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num.to_string()), expected, "{name}: {num}");
        }
    }

    /// Uzor: za svaka dva početna broja se niz ispiše, pa uporedi ceo tekst.
    fn expected(num: &str) -> bool {
        let n = num.len();
        for i in 1..n {
            for j in i + 1..n {
                let (a, b) = (&num[..i], &num[i..j]);
                if [a, b].iter().any(|x| x.len() > 1 && x.starts_with('0')) {
                    continue;
                }
                let mut text = num[..j].to_string();
                let (mut a, mut b): (u128, u128) = (a.parse().unwrap(), b.parse().unwrap());
                while text.len() < n {
                    (a, b) = (b, a + b);
                    text += &b.to_string();
                }
                if text == num {
                    return true;
                }
            }
        }
        false
    }

    /// Niz koji počinje sa dva data broja, dok ne pređe `least` cifara.
    fn sequence(mut a: u128, mut b: u128, least: usize) -> String {
        let mut text = format!("{a}{b}");
        loop {
            (a, b) = (b, a + b);
            text += &b.to_string();
            if text.len() >= least {
                return text;
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check("112358", true);
        check("199100199", true);
    }

    #[test]
    fn traps() {
        check("1", false);
        check("12", false);
        check("11", false); // dva broja nisu dovoljna
        check("000", true);
        check("00000", true);
        check("0000000000000000000000000000000000", true);
        check("101", true); // 1, 0, 1
        check("1203", false); // 1 + 2 nije 03
        check("1023", false); // 1 + 02 nije dozvoljeno
        check("0235813", false);
        check("02358", false);
        check("011235", true);
        check("99100199", true); // 99, 100, 199
        check("99100198", false);
        check("9918", true); // zbir ima jednu cifru više
        check("99918", false);
        check("9999198", true); // 99, 99, 198
        check("198019823962", true); // 1980, 1982, 3962
        check("211738", true); // 21, 17, 38
        check("121474836472147483648", true); // zbir ne staje u i32
    }

    /// Najduži ulaz i najduži mogući sabirci: 17 cifara.
    #[test]
    fn longest() {
        for (a, b) in [
            (1, 99_999_999_999_999_999),
            (9, 99_999_999_999_999_991),
            (99_999_999_999_999_999, 1),
            (10_000_000_000_000_000, 7),
        ] {
            let text = sequence(a, b, 0);
            assert!((35..=36).contains(&text.len()), "{text}");
            if text.len() == 35 {
                check(&text, true);
            }
        }
        check(
            "12345678901234567543210987654321111",
            expected("12345678901234567543210987654321111"),
        );
        check(&"9".repeat(35), false);
        check(&"1".repeat(35), false);
        check(&format!("1{}", "0".repeat(34)), false);
        check(&"0".repeat(35), true);
        let fibonacci = sequence(1, 1, 35);
        check(&fibonacci[..], fibonacci.len() == 35);
    }

    /// Bez ograničenja dužine rade samo rešenja koja sabiraju tekst.
    #[test]
    fn no_length_limit() {
        // dva broja od po 60 cifara i njihov zbir
        let (a, b) = ("7".repeat(60), "1".repeat(60));
        for (last, want) in [("8", true), ("9", false)] {
            let num = format!("{a}{b}{}{last}", "8".repeat(59));
            assert_eq!(text_addition::is_additive_number(num.clone()), want);
            assert_eq!(compare_in_place::is_additive_number(num), want);
        }
    }

    /// Svi tekstovi do pet cifara.
    #[test]
    fn every_short_input() {
        for n in 1..=5_usize {
            for code in 0..10_u32.pow(n as u32) {
                let num = format!("{code:0n$}");
                check(&num, expected(&num));
            }
        }
    }

    /// Slučajni tekstovi, ispravni nizovi, i nizovi sa jednom promenjenom
    /// cifrom, svih dužina do 35.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 12) % limit
        };
        let mut yes = 0;
        for round in 0..30_000 {
            let mut num = if round % 3 == 0 {
                let (n, kinds) = (1 + below(35), 1 + below(10));
                (0..n)
                    .map(|_| char::from(b'0' + below(kinds) as u8))
                    .collect()
            } else {
                let (a, b) = (
                    10_u64.pow(below(17) as u32 + 1),
                    10_u64.pow(below(17) as u32 + 1),
                );
                let least = below(36) as usize;
                sequence(below(a).into(), below(b).into(), least)
            };
            if num.len() > 35 {
                continue;
            }
            if round % 3 == 2 {
                let at = below(num.len() as u64) as usize;
                num.replace_range(at..=at, &below(10).to_string());
            }
            let want = expected(&num);
            yes += usize::from(want);
            check(&num, want);
        }
        assert!(yes > 2_500, "{yes}");
    }
}
