//! Brzo stepenovanje od najnižeg bita: kvadrati osnove, pa množenje onih
//! koji trebaju. Najviše dva množenja po bitu izložioca.

/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).
pub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {
    let mut square = base % modulus;
    let mut result = 1 % modulus;
    let mut rest = exponent;
    while rest > 0 {
        // Bit kaže da li ovaj kvadrat ulazi u proizvod.
        if rest & 1 == 1 {
            result = multiply(result, square, modulus);
        }
        rest >>= 1;
        // Iza poslednjeg bita novi kvadrat nikom ne treba.
        if rest > 0 {
            square = multiply(square, square, modulus);
        }
    }
    result
}

/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.
fn multiply(a: u64, b: u64, modulus: u64) -> u64 {
    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64
}
