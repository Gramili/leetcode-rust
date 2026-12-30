//! Maska popunjena pomeranjima: najviša jedinica se razlije udesno.

/// Posle k-tog koraka je popunjeno 2ᵏ mesta od najviše jedinice nadole.
pub fn find_complement(num: i32) -> i32 {
    // `| 1` menja masku samo za broj 0, koji ima jednu cifru
    let mut mask = num | 1;
    mask |= mask >> 1; // dva mesta
    mask |= mask >> 2; // četiri
    mask |= mask >> 4; // osam
    mask |= mask >> 8; // šesnaest
    mask |= mask >> 16; // sva 32
    // XOR sa jedinicom okreće bit, a sa nulom ga ostavlja
    num ^ mask
}
