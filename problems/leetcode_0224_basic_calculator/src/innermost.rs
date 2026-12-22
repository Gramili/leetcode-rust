//! Gruba sila: najdublja zagrada se zameni svojom vrednošću, u samom
//! tekstu, dok zagrada ima. Vreme O(n²), dodatna memorija O(1).

pub fn calculate(s: String) -> i32 {
    /// Zbir bez zagrada. Pošto vrednost zagrade može da bude negativna,
    /// ispred broja sme da stoji i više znakova zaredom: `1--2`.
    fn flat(text: &str) -> i64 {
        let (mut total, mut sign, mut number) = (0, 1, 0);
        let mut after_number = false;
        for byte in text.bytes() {
            match byte {
                b'0'..=b'9' => {
                    number = number * 10 + i64::from(byte - b'0');
                    after_number = true;
                }
                b'+' | b'-' => {
                    if after_number {
                        // Broj je pročitan do kraja, pa ide u zbir.
                        total += sign * number;
                        (sign, number, after_number) = (1, 0, false);
                    }
                    if byte == b'-' {
                        // Dva minusa zaredom se ponište.
                        sign = -sign;
                    }
                }
                _ => {} // razmak
            }
        }
        total + sign * number
    }

    let mut text = s;
    // Prva zatvorena zagrada zatvara poslednju otvorenu pre sebe, i
    // između njih nema drugih zagrada.
    while let Some(close) = text.find(')') {
        let open = text[..close].rfind('(').expect("par zagrade");
        let value = flat(&text[open + 1..close]);
        // Sve iza zagrade se pomera ulevo; to je cena ovog rešenja.
        text.replace_range(open..=close, &value.to_string());
    }
    flat(&text) as i32
}
