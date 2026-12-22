//! LeetCode 224: Basic Calculator.
//! https://leetcode.com/problems/basic-calculator/
//!
//! Vrednost izraza sa brojevima, + i −, zagradama i razmacima.

pub mod innermost;
pub mod recursive;
pub mod signs;
pub mod stack_sum;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("innermost", innermost::calculate),
    ("recursive", recursive::calculate),
    ("stack_sum", stack_sum::calculate),
    ("signs", signs::calculate),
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
        check("1 + 1", 2);
        check(" 2-1 + 2 ", 3);
        check("(1+(4+5+2)-3)+(6+8)", 23);
    }

    #[test]
    fn signs_and_parentheses() {
        check("10 - (4 - 7)", 13); // minus obrće i znak unutra
        check("-(3 - (10 - 4) + 2) + 5", 6);
        check("1-(2-(3-(4-5)))", 3);
        check("(5)-((((3))))", 2);
        check("1-(-2)", 3);
    }

    #[test]
    fn unary_minus() {
        check("-7", -7);
        check("-(2 + 3)", -5);
        check("(-1 + 4)", 3); // odmah posle zagrade
        check("-(-(-1))", -1);
        check(" ( - ( 2 ) ) ", -2);
    }

    #[test]
    fn digits_and_spaces() {
        check("0", 0);
        check("   42   ", 42);
        check("2147483647", i32::MAX);
        check("-2147483647 - 1", i32::MIN);
        check("-1-(-2147483647-1)", i32::MAX);
        check("100 - 99 + 1000", 1001);
    }

    /// Svaki račun u zagradama staje u i32, a kad se zagrade otvore, zbir
    /// usput ode na −4 milijarde. Zato `signs` sabira u i64.
    #[test]
    fn opened_parentheses_leave_i32_on_the_way() {
        check("-2000000000 - (2000000000 - 2000000000)", -2_000_000_000);
        let opened = (-2_000_000_000_i32).checked_sub(2_000_000_000);
        assert_eq!(opened, None);
    }

    /// Najveće ograničenje: 300.000 znakova. Najdublje su zagrade oko
    /// jednog broja, skoro 150.000. Rekurzija zato radi u niti sa velikim
    /// stekom: u običnoj niti testa, sa 2 MB, prekinula bi program. Gruba
    /// sila je za toliku dubinu prespora.
    #[test]
    fn largest_input() {
        let depth = 149_999;
        let deep = format!("{}7{}", "(".repeat(depth), ")".repeat(depth));
        let flat = format!("7{}", "-1+1".repeat(74_999));
        assert!(deep.len() <= 300_000 && flat.len() <= 300_000);
        std::thread::Builder::new()
            .stack_size(256 << 20)
            .spawn(move || {
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(flat.clone()), 7, "{name}");
                    if name != "innermost" {
                        assert_eq!(solve(deep.clone()), 7, "{name}");
                    }
                }
            })
            .unwrap()
            .join()
            .unwrap();
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }

        /// Dopiše slučajan zbir u `out` i vrati njegovu vrednost, koju
        /// računa uporedo sa pravljenjem, bez čitanja teksta.
        fn sum(&mut self, depth: u32, out: &mut String) -> i32 {
            let mut total = 0;
            for i in 0..1 + self.below(4) {
                // Ispred prvog sabirka sme samo minus, ili ništa.
                let minus = self.below(if i == 0 { 4 } else { 2 }) == 0;
                out.push_str(["", " "][self.below(2) as usize]);
                out.push_str(if minus {
                    "-"
                } else if i > 0 {
                    "+"
                } else {
                    ""
                });
                out.push_str(["", "  "][self.below(2) as usize]);
                let value = if depth > 0 && self.below(3) == 0 {
                    out.push('(');
                    let inside = self.sum(depth - 1, out);
                    out.push(')');
                    inside
                } else {
                    let number = self.below(1200) as i32;
                    out.push_str(&number.to_string());
                    number
                };
                total += if minus { -value } else { value };
            }
            total
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..20_000 {
            let mut text = String::new();
            let expected = random.sum(round % 6, &mut text);
            check(&text, expected);
        }
    }
}
