//! Konačni automat: šta znači sledeći znak zavisi od trenutnog stanja.
//! Vreme O(n), dodatna memorija O(1).

pub fn my_atoi(s: String) -> i32 {
    // Sve što treba znati o dosad pročitanom delu teksta.
    enum State {
        Start,  // samo razmaci, broj još nije počeo
        Signed, // pročitan je znak, sledi prva cifra
        Number, // pročitana je bar jedna cifra
    }

    // Najveća apsolutna vrednost koja sme da se pojavi: 2 na 31.
    const LIMIT: i64 = 1 << 31;

    let mut state = State::Start;
    let mut negative = false;
    let mut value = 0_i64;

    for byte in s.bytes() {
        // Par (stanje, znak) jednoznačno određuje sledeće stanje.
        state = match (state, byte) {
            // Razmaci se preskaču samo pre broja.
            (State::Start, b' ') => State::Start,

            // Znak je dozvoljen samo na početku, dakle najviše jednom.
            (State::Start, b'+' | b'-') => {
                negative = byte == b'-';
                State::Signed
            }

            // Cifra je dozvoljena uvek, i posle nje se čeka nova cifra.
            (_, b'0'..=b'9') => {
                // Vrednost se zadrži na granici, pa ni i64 ne prekorači.
                value = (value * 10 + i64::from(byte - b'0')).min(LIMIT);
                State::Number
            }

            // Sve ostalo prekida čitanje, u bilo kom stanju.
            _ => break,
        };
    }

    // Za pozitivne je 2 na 31 za jedan preveliko, a clamp to ispravi.
    let signed = if negative { -value } else { value };
    signed.clamp(i64::from(i32::MIN), i64::from(i32::MAX)) as i32
}
