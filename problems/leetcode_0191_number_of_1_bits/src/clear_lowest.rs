//! Brisanje najnižeg bita: jedan krug po jedinici, a nule se preskaču.

/// Broj krugova je broj jedinica, pa je brojač krugova i odgovor.
pub fn hamming_weight(n: i32) -> i32 {
    let mut rest = n as u32;
    let mut count = 0;
    // uslov je i zaštita: od nule ne sme da se oduzme 1
    while rest != 0 {
        // oduzimanje promeni samo deo od najniže jedinice nadesno, a
        // presek taj deo obriše
        rest &= rest - 1;
        count += 1;
    }
    count
}
