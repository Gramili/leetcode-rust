//! Dva steka: brojevi, i operatori koji još čekaju desnu stranu.
//! Vreme O(n). Na steku su najviše dva operatora, pa je memorija O(1).

pub fn calculate(s: String) -> i32 {
    fn rank(operator: u8) -> u8 {
        if matches!(operator, b'*' | b'/') {
            2
        } else {
            1
        }
    }
    /// Skine jedan operator i dva broja, i vrati rezultat među brojeve.
    fn apply(numbers: &mut Vec<i64>, operators: &mut Vec<u8>) {
        let operator = operators.pop().expect("operator");
        // Gornji broj je pročitan kasnije, pa je desni.
        let right = numbers.pop().expect("desni broj");
        let left = numbers.pop().expect("levi broj");
        numbers.push(match operator {
            b'+' => left + right,
            b'-' => left - right,
            b'*' => left * right,
            _ => left / right, // odseca ka nuli
        });
    }

    let (mut numbers, mut operators) = (Vec::new(), Vec::new());
    let mut number = 0;
    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),
            b' ' => {}
            operator => {
                numbers.push(number);
                number = 0;
                // Ko je jači ili jednak, a napisan ranije, računa se sada.
                let ready = |&top: &u8| rank(top) >= rank(operator);
                while operators.last().is_some_and(ready) {
                    apply(&mut numbers, &mut operators);
                }
                operators.push(operator);
            }
        }
    }
    numbers.push(number);
    while !operators.is_empty() {
        apply(&mut numbers, &mut operators);
    }
    numbers[0] as i32
}
