//! Potpuni sabirač: jedno po jedno mesto, sa prenosom kao na papiru.

/// Maska `place` ima jednu jedinicu i obilazi mesta zdesna nalevo.
pub fn get_sum(a: i32, b: i32) -> i32 {
    let (mut sum, mut carry) = (0, 0);
    let mut place = 1;
    // posle mesta 31 jedinica ispadne iz tipa, i maska postane nula
    while place != 0 {
        let (x, y) = (a & place, b & place);
        // cifra zbira je 1 kad je među tri ulaza neparno jedinica
        sum |= x ^ y ^ carry;
        // prenos nastaje kad su bar dva ulaza 1; pripada mestu levo
        carry = ((x & y) | (carry & (x ^ y))) << 1;
        place <<= 1;
    }
    sum
}
