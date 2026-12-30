//! Vraćanje unazad: grade se samo brojevi bez ponovljene cifre.
//! Vreme O(K), gde je K odgovor, a dodatna memorija O(n).

pub fn count_numbers_with_unique_digits(n: i32) -> i32 {
    /// Broj čije su cifre u `used`, i svi koji se dobiju dopisivanjem
    /// još najviše `left` cifara zdesna.
    fn count(used: u32, left: i32) -> i32 {
        let mut total = 1; // sam taj broj
        if left > 0 {
            for digit in 0..10 {
                let bit = 1 << digit;
                if used & bit == 0 {
                    total += count(used | bit, left - 1);
                }
            }
        }
        total
    }

    let mut total = 1; // nula, jedini broj koji počinje nulom
    if n > 0 {
        for first in 1..10 {
            total += count(1 << first, n - 1);
        }
    }
    total
}
