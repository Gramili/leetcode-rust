//! Brzo stepenovanje od najvišeg bita: rezultat se kvadrira, a za
//! jedinicu se još jednom pomnoži osnovom. Jedna promenljiva manje.

/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).
pub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {
    let base = base % modulus;
    let mut result = 1 % modulus;
    // Vodeće nule bi samo kvadrirale jedinicu, pa se preskaču.
    let bits = u64::BITS - exponent.leading_zeros();
    for place in (0..bits).rev() {
        // Nov bit na kraju udvostruči dosadašnji izložilac...
        result = multiply(result, result, modulus);
        if exponent >> place & 1 == 1 {
            // ...a jedinica mu doda još jedan činilac.
            result = multiply(result, base, modulus);
        }
    }
    result
}

/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.
fn multiply(a: u64, b: u64, modulus: u64) -> u64 {
    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64
}
