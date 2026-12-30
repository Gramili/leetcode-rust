//! LeetCode 439: Ternary Expression Parser (traži pretplatu).
//! https://leetcode.com/problems/ternary-expression-parser/
//!
//! Izraz je cifra, `T` ili `F`, ili uslov `T?a:b` u kom su a i b opet izrazi.
//! Uslov je uvek slovo `T` ili `F`, bez zagrada. Vrati vrednost izraza, a to
//! je jedan znak. Zapis je ispravan i ima od 5 do 10.000 znakova.

pub mod recursion;
pub mod right_to_left;
pub mod skip_branch;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("recursion", recursion::parse_ternary),
    ("right_to_left", right_to_left::parse_ternary),
    ("skip_branch", skip_branch::parse_ternary),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(expression: &str, expected: char) {
        for (name, solve) in SOLUTIONS {
            let got = solve(expression.to_string());
            assert_eq!(got, expected.to_string(), "{name}: {expression:.60}");
        }
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }

        fn leaf(&mut self) -> char {
            char::from(b"0123456789TF"[self.below(12)])
        }

        /// Dopiše izraz sa tačno `questions` uslova i vrati vrednost, koja
        /// se zna iz samog pravljenja, bez čitanja zapisa.
        fn grow(&mut self, questions: usize, out: &mut String) -> char {
            if questions == 0 {
                let leaf = self.leaf();
                out.push(leaf);
                return leaf;
            }
            let holds = self.below(2) == 0;
            let first = self.below(questions);
            out.push_str(if holds { "T?" } else { "F?" });
            let yes = self.grow(first, out);
            out.push(':');
            let no = self.grow(questions - 1 - first, out);
            if holds { yes } else { no }
        }
    }

    #[test]
    fn leetcode_examples() {
        check("T?2:3", '2');
        check("F?1:T?4:5", '4');
        check("T?T?F:5:3", 'F');
    }

    #[test]
    fn one_condition() {
        check("F?2:3", '3');
        check("T?T:F", 'T');
        check("F?T:F", 'F');
        check("T?F:T", 'F');
    }

    /// Kad bi se grupisalo sleva, (T?F:T)?1:2 bi bilo 2.
    #[test]
    fn groups_from_the_right() {
        check("T?F:T?1:2", 'F');
        check("F?T:F?1:2", '2');
        check("T?T:F?1:2", 'T');
    }

    /// Prva dvotačka ne pripada prvom znaku pitanja.
    #[test]
    fn nested_in_first_branch() {
        check("F?T?1:2:3", '3');
        check("F?T?1:F?2:3:4", '4');
        check("F?T?T?1:2:3:F?4:5", '5');
        check("T?F?1:T?2:3:4", '2');
    }

    /// Najduži zapisi: 2.499 uslova (9.997 znakova), sve u prvoj grani, i
    /// sve u drugoj, sa oba uslova.
    #[test]
    fn longest_chains() {
        let depth = 2_499;
        for condition in ["T?", "F?"] {
            let first = format!("{}7{}", condition.repeat(depth), ":3".repeat(depth));
            let second = format!("{}7", format!("{condition}3:").repeat(depth));
            assert!(first.len() == 9_997 && second.len() == 9_997);
            let holds = condition == "T?";
            check(&first, if holds { '7' } else { '3' });
            check(&second, if holds { '3' } else { '7' });
        }
    }

    #[test]
    fn random_trees() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..30_000 {
            let questions = 1 + round % 12;
            let mut text = String::new();
            let expected = random.grow(questions, &mut text);
            assert_eq!(text.len(), 4 * questions + 1);
            check(&text, expected);
        }
        for _ in 0..200 {
            let mut text = String::new();
            let expected = random.grow(2_499, &mut text);
            check(&text, expected);
        }
    }

    /// Dokaz sa stranice, u oba smera. Višak znakova pitanja nad dvotačkama
    /// unutar izraza nikad nije negativan, a na kraju je nula. Zato je kraj
    /// prve grane prva dvotačka na kojoj bi višak pao ispod nule.
    #[test]
    fn balance_never_drops() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..5_000 {
            let mut text = String::new();
            random.grow(round % 20, &mut text);
            let mut balance = 0;
            for byte in text.bytes() {
                balance += i32::from(byte == b'?') - i32::from(byte == b':');
                assert!(balance >= 0, "{text}");
            }
            assert_eq!(balance, 0, "{text}");
        }
    }

    /// Znakovi se smenjuju: vrednost ili uslov, pa razdvajač.
    #[test]
    fn separators_on_odd_places() {
        let mut random = Random(0x0123_4567_89AB_CDEF);
        for round in 0..5_000 {
            let mut text = String::new();
            random.grow(round % 20, &mut text);
            for (i, byte) in text.bytes().enumerate() {
                assert_eq!(matches!(byte, b'?' | b':'), i % 2 == 1, "{text}");
            }
        }
    }
}
