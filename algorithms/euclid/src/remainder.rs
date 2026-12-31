//! Euklidov algoritam sa ostatkom: svi jednaki kvadrati odjednom.
//! Najviše oko 1,44 · log₂ b deljenja, i to samo za Fibonačijeve brojeve.

pub fn gcd(mut a: u64, mut b: u64) -> u64 {
    // Kad ostatka više nema, manja stranica je tačno popločala veću.
    while b != 0 {
        // Kvadrat stranice b staje a / b puta, a ostaje traka a % b.
        (a, b) = (b, a % b);
    }
    a
}
