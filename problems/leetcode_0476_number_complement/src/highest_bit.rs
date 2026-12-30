//! Maska iz broja vodećih nula: jedna naredba umesto petlje.

/// Okreće samo cifre zapisa, od najviše jedinice nadole.
pub fn find_complement(num: i32) -> i32 {
    // Koliko nula stoji ispred zapisa. `| 1` je zbog broja 0: on ima jednu
    // cifru, a ovako je nula najviše 31, pa je i pomeranje dozvoljeno.
    let empty = (num | 1).leading_zeros();
    // sve jedinice, pa sleva uđe toliko nula
    let mask = u32::MAX >> empty;
    // XOR sa jedinicom okreće bit, a sa nulom ga ostavlja
    num ^ mask as i32
}
