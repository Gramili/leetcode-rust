//! Stepen po modulu množenjem redom: izložilac kaže koliko puta.
//! O(e) množenja, pa vreme raste sa vrednošću izložioca.

/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).
pub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {
    let base = base % modulus;
    // Prazan proizvod je 1, a po modulu 1 je i to 0.
    let mut result = 1 % modulus;
    for _ in 0..exponent {
        // Ostatak posle svakog množenja, da broj ne naraste.
        result = multiply(result, base, modulus);
    }
    result
}

/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.
fn multiply(a: u64, b: u64, modulus: u64) -> u64 {
    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64
}
