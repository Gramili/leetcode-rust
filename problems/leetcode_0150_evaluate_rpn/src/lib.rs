//! LeetCode 150: Evaluate Reverse Polish Notation.
//! https://leetcode.com/problems/evaluate-reverse-polish-notation/
//!
//! Izračunaj izraz zapisan u obrnutoj poljskoj notaciji: operator stoji iza
//! svoja dva operanda.

pub mod recursive;
pub mod reduce;
pub mod stack;

pub type Solver = fn(Vec<String>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("stack", stack::eval_rpn),
    ("recursive", recursive::eval_rpn),
    ("reduce", reduce::eval_rpn),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn tokens(text: &str) -> Vec<String> {
        text.split_whitespace().map(String::from).collect()
    }

    fn check(text: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tokens(text)), expected, "{name}: {text}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("2 1 + 3 *", 9);
        check("4 13 5 / +", 6);
        check("10 6 9 3 + -11 * / * 17 + 5 +", 22);
    }

    #[test]
    fn edge_cases() {
        // Jedan broj je ceo izraz, i sa znakom.
        check("7", 7);
        check("-200", -200);
        // Redosled operanada: levi je onaj koji je napisan ranije.
        check("5 2 -", 3);
        check("2 5 -", -3);
        // Deljenje odseca ka nuli, i za negativne.
        check("-7 2 /", -3);
        check("7 -2 /", -3);
        check("0 5 /", 0);
        // Rezultat staje u i32 i kad je blizu granice.
        check("200 200 * 200 * 200 * 2 /", 800_000_000);
        check("-200 200 * 200 * 200 * 200 /", -8_000_000);
    }

    /// Nasumičan ispravan izraz i njegova vrednost, računata usput.
    fn random_expression(next: &mut impl FnMut(usize) -> usize, n: usize) -> (String, i32) {
        let mut text: Vec<String> = Vec::new();
        let mut values: Vec<i64> = Vec::new();
        // Broj sme dok ima mesta da se svi brojevi spoje; operator kad
        // na steku ima bar dva.
        while text.len() < n || values.len() > 1 {
            let room = n.saturating_sub(text.len()) > values.len();
            if values.len() < 2 || (room && next(2) == 0) {
                let number = next(401) as i64 - 200;
                values.push(number);
                text.push(number.to_string());
                continue;
            }
            let right = values.pop().unwrap();
            let left = values.pop().unwrap();
            let ops = ['+', '-', '*', '/'];
            let mut op = ops[next(4)];
            let fits = |v: i64| v.abs() <= 100_000_000;
            if (op == '*' && !fits(left * right)) || (op == '/' && right == 0) {
                op = if fits(left + right) { '+' } else { '-' };
            }
            if op == '+' && !fits(left + right) {
                op = '-';
            }
            if op == '-' && !fits(left - right) {
                op = '+';
            }
            values.push(match op {
                '+' => left + right,
                '-' => left - right,
                '*' => left * right,
                _ => left / right,
            });
            text.push(op.to_string());
        }
        (text.join(" "), values[0] as i32)
    }

    #[test]
    fn random_expressions() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            let n = if round < 5 { 10_000 } else { 1 + next(40) };
            let (text, value) = random_expression(&mut next, n);
            check(&text, value);
        }
    }

    #[test]
    fn deepest() {
        // Najduži dozvoljeni izraz, ugnježden na obe strane.
        let left = format!("1{}", " 1 +".repeat(4_999));
        check(&left, 5_000);
        let right = format!("{}1{}", "1 ".repeat(4_999), " +".repeat(4_999));
        check(&right, 5_000);
    }
}
