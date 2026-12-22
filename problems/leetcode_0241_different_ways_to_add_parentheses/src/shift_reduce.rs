//! Stek: u svakom trenutku se ili uzme sledeći broj ili izračuna vrh.

/// Vraćanje unazad: svaki redosled računanja prođe se tačno jednom.
pub fn diff_ways_to_compute(expression: String) -> Vec<i32> {
    /// Brojevi koji čekaju, i znaci između njih.
    struct Stack {
        values: Vec<i32>,
        signs: Vec<u8>,
    }

    /// `rest` je nepročitani deo: znak i broj iza njega.
    fn step(rest: &[(u8, i32)], stack: &mut Stack, all: &mut Vec<i32>) {
        // prvi izbor: sledeći znak i broj idu na stek
        if let Some((&(sign, number), later)) = rest.split_first() {
            stack.signs.push(sign);
            stack.values.push(number);
            step(later, stack, all);
            stack.values.pop();
            stack.signs.pop();
        } else if stack.signs.is_empty() {
            // ništa ne čeka ni u izrazu ni na steku
            all.push(stack.values[0]);
        }
        // drugi izbor: dva gornja broja se spoje u jedan
        if let Some(sign) = stack.signs.pop() {
            let b = stack.values.pop().unwrap();
            let a = stack.values.pop().unwrap();
            stack.values.push(match sign {
                b'+' => a.wrapping_add(b),
                b'-' => a.wrapping_sub(b),
                _ => a.wrapping_mul(b),
            });
            step(rest, stack, all);
            // stek se vrati kakav je bio, zbog onog ko je pozvao
            stack.values.pop();
            stack.values.push(a);
            stack.values.push(b);
            stack.signs.push(sign);
        }
    }

    let numbers = expression.split(['+', '-', '*']);
    let mut numbers = numbers.map(|n| n.parse().unwrap());
    // prvi broj nema znak ispred, pa odmah ide na stek
    let mut stack = Stack {
        values: vec![numbers.next().unwrap()],
        signs: Vec::new(),
    };
    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());
    let rest: Vec<(u8, i32)> = signs.zip(numbers).collect();
    let mut all = Vec::new();
    step(&rest, &mut stack, &mut all);
    all
}
