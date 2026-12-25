//! LeetCode 301: Remove Invalid Parentheses.
//! https://leetcode.com/problems/remove-invalid-parentheses/
//!
//! Obriši najmanji broj zagrada tako da ostale budu ispravno uparene, i
//! vrati sve različite tekstove koji tako nastaju, bilo kojim redom. Tekst
//! ima od 1 do 25 znakova: mala slova i najviše 20 zagrada `(` i `)`.

pub mod first_excess;
pub mod keep_or_skip;
pub mod levels;
pub mod two_sides;

pub type Solution = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("levels", levels::remove_invalid_parentheses),
    ("keep_or_skip", keep_or_skip::remove_invalid_parentheses),
    ("first_excess", first_excess::remove_invalid_parentheses),
    ("two_sides", two_sides::remove_invalid_parentheses),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled nije zadat, pa se porede uređeni spiskovi. Ponovljen tekst
    /// ostaje dvaput, i test ga tako otkrije.
    fn sorted(solve: Solution, s: &str) -> Vec<String> {
        let mut all = solve(s.to_string());
        all.sort();
        all
    }

    fn check(s: &str, expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort();
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve, s), expected, "{name}: {s}");
        }
    }

    /// Uzor: svi podskupovi zagrada. Ispravnost se proverava brisanjem
    /// parova `()`, a ne brojačem.
    fn expected(s: &str) -> Vec<String> {
        let places: Vec<usize> = (0..s.len())
            .filter(|&i| matches!(s.as_bytes()[i], b'(' | b')'))
            .collect();
        let mut best = (u32::MAX, Vec::new());
        for code in 0..1_u32 << places.len() {
            if code.count_ones() > best.0 {
                continue;
            }
            let gone =
                |i| (places.iter().position(|&p| p == i)).is_some_and(|k| code >> k & 1 == 1);
            let text: String = (s.chars().enumerate())
                .filter(|&(i, _)| !gone(i))
                .map(|(_, c)| c)
                .collect();
            let mut only: String = text.chars().filter(|c| "()".contains(*c)).collect();
            while only.contains("()") {
                only = only.replace("()", "");
            }
            if only.is_empty() {
                if code.count_ones() < best.0 {
                    best = (code.count_ones(), Vec::new());
                }
                best.1.push(text);
            }
        }
        best.1.sort();
        best.1.dedup();
        best.1
    }

    #[test]
    fn leetcode_examples() {
        check("()())()", &["(())()", "()()()"]);
        check("(a)())()", &["(a())()", "(a)()()"]);
        check(")(", &[""]);
    }

    #[test]
    fn borders() {
        check("a", &["a"]);
        check("(", &[""]);
        check("()", &["()"]);
        check("(a", &["a"]);
        check("))a((", &["a"]);
        check("a)b)c", &["abc"]);
        check("())", &["()"]); // dva brisanja daju isti tekst
        check("(()", &["()"]);
        check("x(y)z", &["x(y)z"]);
        // višak sa obe strane: 2 · 2 načina
        check("()a)(b()", &["()ab()", "()a(b)", "(a)b()", "(a)(b)"]);
        // prvo mesto sa viškom nije jedino gde sme da se briše
        check("()a)b)", &["(ab)", "(a)b", "()ab"]);
    }

    /// Svi tekstovi do sedam znakova iz `(`, `)` i `a`.
    #[test]
    fn every_short_input() {
        for n in 1..=7_u32 {
            for code in 0..3_usize.pow(n) {
                let s: String = (0..n)
                    .map(|i| ['(', ')', 'a'][code / 3_usize.pow(i) % 3])
                    .collect();
                let want = expected(&s);
                for (name, solve) in SOLUTIONS {
                    assert_eq!(sorted(solve, &s), want, "{name}: {s}");
                }
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..300 {
            let n = 8 + below(5);
            let s: String = (0..n)
                .map(|_| ['(', ')', '(', ')', 'a', 'b'][below(6)])
                .collect();
            let want = expected(&s);
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve, &s), want, "{name}: {s}");
            }
        }
    }

    /// Najduži dozvoljeni: 20 zagrada i 5 slova.
    #[test]
    fn longest() {
        let cases = [
            "))))))))))((((((((((abcde",
            "((((((((((abcde))))))))))",
            "a((((((((((((((((((((bcde",
            ")a(b)c(d)e()()()(((()))()",
            "()a)()b)()c)(d(e()(()())(",
        ];
        for s in cases {
            assert_eq!(s.len(), 25);
            let want = sorted(SOLUTIONS[0].1, s);
            for (name, solve) in SOLUTIONS {
                assert_eq!(sorted(solve, s), want, "{name}: {s}");
            }
        }
    }

    /// Raspored sa najviše odgovora među svim tekstovima od 20 zagrada.
    /// Brojka stoji na stranici. Traje, pa se pušta samo po potrebi:
    /// `cargo test --release -p <paket> --lib -- --ignored --nocapture`
    #[test]
    #[ignore]
    fn most_answers() {
        for n in [5, 10, 15, 20] {
            let mut best = (0, String::new());
            for code in 0..1_u32 << n {
                let s: String = (0..n)
                    .map(|i| ['(', ')'][(code >> i & 1) as usize])
                    .collect();
                let count = two_sides::remove_invalid_parentheses(s.clone()).len();
                if count > best.0 {
                    best = (count, s);
                }
            }
            println!("{n}: {best:?}");
        }
    }
}
