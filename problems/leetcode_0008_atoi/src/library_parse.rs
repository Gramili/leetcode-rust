//! Izdvoj deo teksta koji liči na broj, a čitanje prepusti metodi parse.
//! Vreme O(n), dodatna memorija O(1).

use std::num::IntErrorKind;

pub fn my_atoi(s: String) -> i32 {
    // Pravilo kaže samo razmak. trim() bi skinuo i tabulator i novi red.
    let text = s.trim_start_matches(' ');

    // Najviše jedan znak. Ako ga nema, ostaje ceo tekst.
    let unsigned = text.strip_prefix(['+', '-']).unwrap_or(text);

    // Koliko cifara ima zaredom odmah posle znaka?
    let digits = unsigned.bytes().take_while(u8::is_ascii_digit).count();

    // Znak i cifre stoje jedno do drugog, pa je broj običan isečak.
    let sign = text.len() - unsigned.len();
    let number = &text[..sign + digits];

    match number.parse::<i32>() {
        Ok(value) => value,
        Err(error) => match error.kind() {
            // Broj je ispravan, ali ne staje: uzmi najbližu granicu.
            IntErrorKind::PosOverflow => i32::MAX,
            IntErrorKind::NegOverflow => i32::MIN,
            // Prazan isečak ili sam znak: cifara nema, pa je odgovor 0.
            _ => 0,
        },
    }
}
