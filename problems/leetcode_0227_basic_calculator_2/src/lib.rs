//! LeetCode 227: Basic Calculator II.
//! https://leetcode.com/problems/basic-calculator-ii/
//!
//! Vrednost izraza sa nenegativnim brojevima i + − * /, bez zagrada.

pub mod last_term;
pub mod split_last;
pub mod two_stacks;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("split_last", split_last::calculate),
    ("two_stacks", two_stacks::calculate),
    ("last_term", last_term::calculate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:.60}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("3+2*2", 7);
        check(" 3/2 ", 1);
        check(" 3+5 / 2 ", 5);
    }

    #[test]
    fn priority_and_order() {
        check("14-3/2", 13);
        check("14 - 3 * 5 / 2 + 6", 13);
        check("2*3*4", 24);
        check("100/10/5", 2); // sleva: (100 / 10) / 5
        check("7/2*2", 6); // nije 7
        check("10-4-3", 3);
        check("1-2*3-4*5", -25);
    }

    #[test]
    fn division_cuts_towards_zero() {
        check("0-7/2", -3); // naniže bi bilo -4
        check("1-7/2*3", -8);
        check("5-9/10", 5);
        assert_eq!(-7_i32 / 2, -3);
        assert_eq!((-7_i32).div_euclid(2), -4);
    }

    #[test]
    fn digits_and_spaces() {
        check("0", 0);
        check("  42  ", 42);
        check("2147483647", i32::MAX);
        check("0-2147483647-1", i32::MIN);
        // Međurezultat ne staje u i32, a vrednost staje.
        check("2147483647*4/8", 1_073_741_823);
    }

    /// Najveće ograničenje: 300.000 znakova. Podela po poslednjem operatoru
    /// je za to prespora, a i previše duboka za nit testa.
    #[test]
    fn largest_input() {
        let sums = format!("7{}", "-1+1".repeat(74_999));
        let products = format!("7{}", "*3/3".repeat(74_999));
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(sums.clone()), 7, "{name}");
            assert_eq!(solve(products.clone()), 7, "{name}");
        }
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }
    }

    /// Sabirci se prave jedan po jedan, a vrednost se računa uporedo, bez
    /// čitanja teksta.
    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..20_000 {
            let (mut text, mut total) = (String::new(), 0);
            for i in 0..1 + random.below(5) {
                let minus = i > 0 && random.below(2) == 0;
                if i > 0 {
                    text.push(if minus { '-' } else { '+' });
                }
                let mut term = random.below(300) as i32;
                text.push_str(&format!("{}{term}", ["", " "][random.below(2) as usize]));
                for _ in 0..random.below(4) {
                    let factor = 1 + random.below(12) as i32;
                    let times = random.below(2) == 0;
                    term = if times { term * factor } else { term / factor };
                    text.push_str(&format!(" {}{factor}", if times { '*' } else { '/' }));
                }
                total += if minus { -term } else { term };
            }
            check(&text, total);
        }
    }
}
