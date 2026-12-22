//! LeetCode 67: Add Binary.
//! https://leetcode.com/problems/add-binary/
//!
//! Dva binarna broja su zadata kao tekst od nula i jedinica, do 10 000
//! cifara svaki i bez vodećih nula. Vrati njihov zbir u istom zapisu.

pub mod blocks;
pub mod digit_by_digit;
pub mod in_place;
pub mod xor_and;

pub type Solver = fn(String, String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("digit_by_digit", digit_by_digit::add_binary),
    ("xor_and", xor_and::add_binary),
    ("in_place", in_place::add_binary),
    ("blocks", blocks::add_binary),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: &str, b: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a.into(), b.into()), expected, "{name}: {a} + {b}");
            assert_eq!(solve(b.into(), a.into()), expected, "{name}: {b} + {a}");
        }
    }

    struct Rng(u64);

    impl Rng {
        fn next(&mut self) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            self.0 >> 8
        }
    }

    #[test]
    fn leetcode_examples() {
        check("11", "1", "100");
        check("1010", "1011", "10101");
    }

    #[test]
    fn zero() {
        check("0", "0", "0");
        check("0", "1", "1");
        check("0", "110", "110");
    }

    #[test]
    fn all_small_pairs() {
        for a in 0..300_u32 {
            for b in 0..=a {
                let sum = a + b;
                check(&format!("{a:b}"), &format!("{b:b}"), &format!("{sum:b}"));
            }
        }
    }

    /// Prenos kroz ceo broj, za dužine oko granica blokova od osam cifara.
    #[test]
    fn carry_through_everything() {
        for length in 1..70 {
            let ones = "1".repeat(length);
            let zeros = "0".repeat(length);
            check(&ones, "1", &format!("1{zeros}"));
            check(&ones, &ones, &format!("{ones}0"));
        }
    }

    #[test]
    fn random_that_fit_u128() {
        let mut rng = Rng(0x2545_F491_4F6C_DD1D);
        for _ in 0..5_000 {
            let mut number = || {
                let high = u128::from(rng.next()) << 64 | u128::from(rng.next());
                high >> (rng.next() % 120)
            };
            let (a, b) = (number(), number());
            let sum = a + b;
            check(&format!("{a:b}"), &format!("{b:b}"), &format!("{sum:b}"));
        }
    }

    /// Najduži brojevi iz zadatka: nema gotovog odgovora, pa se porede
    /// međusobno. Prenos u nasumičnim brojevima retko ide daleko.
    #[test]
    fn longest_agree() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for length in [1, 9, 1_000, 9_993, 10_000] {
            let mut number = |length: usize| -> String {
                let digit = |i| {
                    if i == 0 || rng.next() % 2 == 1 {
                        '1'
                    } else {
                        '0'
                    }
                };
                (0..length).map(digit).collect()
            };
            let (a, b) = (number(10_000), number(length));
            let expected = digit_by_digit::add_binary(a.clone(), b.clone());
            check(&a, &b, &expected);
        }
    }

    /// Najgori slučaj. `xor_and` je ovde kvadratan, pa dobija kraći broj.
    #[test]
    fn longest_with_full_carry() {
        for (name, solve) in SOLUTIONS {
            let length = if name == "xor_and" { 1_000 } else { 10_000 };
            let sum = solve("1".repeat(length), "1".into());
            assert_eq!(sum, format!("1{}", "0".repeat(length)), "{name}");
        }
    }
}
