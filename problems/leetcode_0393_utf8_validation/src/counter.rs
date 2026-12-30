//! Brojač: koliko nastavaka još mora da dođe pre sledećeg znaka.

/// Jedan broj je celo pamćenje: 0 znači da sledeći bajt počinje nov znak.
pub fn valid_utf8(data: Vec<i32>) -> bool {
    let mut missing = 0;
    for x in data {
        // važi samo najnižih 8 bita broja
        let byte = x as u8;
        if missing > 0 {
            // usred znaka sme da dođe samo nastavak, 10xxxxxx
            if byte >> 6 != 0b10 {
                return false;
            }
            missing -= 1;
        } else if byte >> 7 == 0 {
            // 0xxxxxxx: ceo znak u jednom bajtu
        } else if byte >> 5 == 0b110 {
            missing = 1;
        } else if byte >> 4 == 0b1110 {
            missing = 2;
        } else if byte >> 3 == 0b11110 {
            missing = 3;
        } else {
            // usamljen nastavak, ili pet i više vodećih jedinica
            return false;
        }
    }
    // započet znak mora i da se završi
    missing == 0
}
