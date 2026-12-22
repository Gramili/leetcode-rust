//! Stek nedovršenih zbirova: otvorena zagrada odloži dosadašnji zbir.
//! Vreme O(n), dodatna memorija O(d), gde je d dubina zagrada.

pub fn calculate(s: String) -> i32 {
    // Za svaku otvorenu zagradu: zbir ispred nje i znak uz nju.
    let mut outside: Vec<(i64, i64)> = Vec::new();
    let (mut total, mut sign, mut number) = (0, 1, 0);

    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),
            b'+' | b'-' => {
                // Operator završava broj ispred sebe.
                total += sign * number;
                number = 0;
                sign = if byte == b'-' { -1 } else { 1 };
            }
            b'(' => {
                // U zagradi počinje nov zbir, od nule.
                outside.push((total, sign));
                (total, sign) = (0, 1);
            }
            b')' => {
                // Cela zagrada od sada vredi kao jedan broj.
                number = total + sign * number;
                (total, sign) = outside.pop().expect("par zagrade");
            }
            _ => {} // razmak
        }
    }
    // Iza poslednjeg broja nema operatora koji bi ga dodao.
    (total + sign * number) as i32
}
