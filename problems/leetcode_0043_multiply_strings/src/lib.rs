//! LeetCode 43: Multiply Strings.
//! https://leetcode.com/problems/multiply-strings/
//!
//! Dva nenegativna broja su zadata kao tekst, do 200 cifara svaki. Vrati
//! njihov proizvod kao tekst, bez gotove biblioteke za velike brojeve i bez
//! pretvaranja celog teksta u broj.

pub mod blocks;
pub mod karatsuba;
pub mod positions;
pub mod row_by_row;

pub type Solver = fn(String, String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("row_by_row", row_by_row::multiply),
    ("positions", positions::multiply),
    ("karatsuba", karatsuba::multiply),
    ("blocks", blocks::multiply),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: &str, b: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a.into(), b.into()), expected, "{name}: {a} * {b}");
            assert_eq!(solve(b.into(), a.into()), expected, "{name}: {b} * {a}");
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

        fn number(&mut self, length: usize) -> String {
            (0..length)
                .map(|i| {
                    let digit = if i == 0 {
                        1 + self.next() % 9
                    } else {
                        self.next() % 10
                    };
                    char::from(b'0' + digit as u8)
                })
                .collect()
        }
    }

    #[test]
    fn leetcode_examples() {
        check("2", "3", "6");
        check("123", "456", "56088");
    }

    #[test]
    fn zero_is_one_digit() {
        check("0", "0", "0");
        check("0", "52", "0");
        check("0", &"9".repeat(200), "0");
    }

    #[test]
    fn zeros_inside_and_at_block_edges() {
        check("1000", "1000", "1000000");
        check("1001", "1001", "1002001");
        for zeros in 0..40 {
            let power = format!("1{}", "0".repeat(zeros));
            check(&power, "7", &format!("7{}", "0".repeat(zeros)));
            check(&power, &power, &format!("1{}", "0".repeat(2 * zeros)));
        }
    }

    #[test]
    fn all_small_pairs() {
        for a in 0..120_u32 {
            for b in 0..120 {
                check(&a.to_string(), &b.to_string(), &(a * b).to_string());
            }
        }
    }

    #[test]
    fn random_that_fit_u128() {
        let mut rng = Rng(0x2545_F491_4F6C_DD1D);
        for _ in 0..5_000 {
            let a = 1 + rng.next() as usize % 19;
            let b = 1 + rng.next() as usize % 19;
            let (a, b) = (rng.number(a), rng.number(b));
            let expected = a.parse::<u128>().unwrap() * b.parse::<u128>().unwrap();
            check(&a, &b, &expected.to_string());
        }
    }

    /// (10^n - 1)^2 = 99…98 00…01: najveći mogući prenos na svakom mestu.
    #[test]
    fn all_nines() {
        for n in [1, 2, 6, 7, 8, 9, 16, 17, 100, 199, 200, 400, 1_000] {
            let nines = "9".repeat(n);
            let (left, right) = ("9".repeat(n - 1), "0".repeat(n - 1));
            check(&nines, &nines, &format!("{left}8{right}1"));
        }
        // Zbirovi bez prenosa su najveći ovde; na cifru po cifru bi se čekalo.
        let expected = format!("{}8{}1", "9".repeat(9_999), "0".repeat(9_999));
        let nines = "9".repeat(10_000);
        assert_eq!(blocks::multiply(nines.clone(), nines.clone()), expected);
        assert_eq!(karatsuba::multiply(nines.clone(), nines), expected);
    }

    /// Za duge brojeve nema gotovog odgovora, pa se rešenja porede među sobom.
    #[test]
    fn random_long_agree() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for length in [50, 191, 192, 193, 200, 385, 500, 1_000, 3_000] {
            let (a, b) = (rng.number(length), rng.number(length - 7));
            check(&a, &b, &row_by_row::multiply(a.clone(), b.clone()));
        }
    }
}
