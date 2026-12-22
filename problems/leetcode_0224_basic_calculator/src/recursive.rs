//! Rekurzija: svaka otvorena zagrada je nov poziv iste funkcije.
//! Vreme O(n), memorija O(d), gde je d dubina zagrada, na stack-u poziva.

use std::str::Bytes;

pub fn calculate(s: String) -> i32 {
    /// Sabira do zatvorene zagrade ili do kraja teksta. Čitač je
    /// zajednički, pa pozivalac nastavlja tačno iza zagrade.
    fn sum(text: &mut Bytes) -> i64 {
        let (mut total, mut sign, mut number) = (0, 1, 0);
        while let Some(byte) = text.next() {
            match byte {
                b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),
                b'+' | b'-' => {
                    // Operator završava broj ispred sebe.
                    total += sign * number;
                    number = 0;
                    sign = if byte == b'-' { -1 } else { 1 };
                }
                // Cela zagrada vredi kao jedan broj.
                b'(' => number = sum(text),
                b')' => break,
                _ => {} // razmak
            }
        }
        // Iza poslednjeg broja nema operatora koji bi ga dodao.
        total + sign * number
    }

    sum(&mut s.bytes()) as i32
}
