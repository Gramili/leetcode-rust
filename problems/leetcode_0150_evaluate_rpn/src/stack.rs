//! Stek brojeva: broj ide na stek, a operator skida dva i vraća rezultat.
//! Vreme O(n), dodatna memorija O(n). Izabrano rešenje.

pub fn eval_rpn(tokens: Vec<String>) -> i32 {
    // Skine dva broja i vrati rezultat operacije. Gornji je desni
    // operand, jer je napisan kasnije: kod "5 2 -" na vrhu je 2.
    fn apply(stack: &mut Vec<i32>, op: impl Fn(i32, i32) -> i32) -> i32 {
        let right = stack.pop().expect("operator bez desnog broja");
        let left = stack.pop().expect("operator bez levog broja");
        op(left, right)
    }

    // Brojeva na steku nikad nema više od polovine znakova plus jedan,
    // jer svaki operator spoji dva u jedan.
    let mut stack: Vec<i32> = Vec::with_capacity(tokens.len() / 2 + 1);
    for token in &tokens {
        let value = match token.as_str() {
            "+" => apply(&mut stack, |a, b| a + b),
            "-" => apply(&mut stack, |a, b| a - b),
            "*" => apply(&mut stack, |a, b| a * b),
            // Deljenje u Rustu odseca ka nuli, baš kao što zadatak traži.
            "/" => apply(&mut stack, |a, b| a / b),
            // Sve ostalo je broj, i sa znakom minus: "-11" nije operator.
            number => number.parse().expect("ceo broj"),
        };
        stack.push(value);
    }
    // Ispravan izraz ostavi tačno jedan broj.
    stack[0]
}
