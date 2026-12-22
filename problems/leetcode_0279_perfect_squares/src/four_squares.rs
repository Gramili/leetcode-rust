//! Teorema: četiri kvadrata su uvek dovoljna, a zna se i kada su nužna.

use std::cmp::Ordering;

/// Oblik broja odlučuje da li je odgovor 4; za ostalo jedan prolaz.
pub fn num_squares(n: i32) -> i32 {
    // Broj 4m i broj m imaju isti odgovor, pa se četvorke skidaju.
    let mut core = n;
    while core % 4 == 0 {
        core /= 4;
    }
    // Ležandr: tri kvadrata nisu dovoljna samo ovde.
    if core % 8 == 7 {
        return 4;
    }

    // Da li je core = a * a + b * b? Mali koren raste, veliki opada.
    let (mut a, mut b) = (0, f64::from(core).sqrt() as i32);
    while a <= b {
        match (a * a + b * b).cmp(&core) {
            // nula nije sabirak: tada je core sam jedan kvadrat
            Ordering::Equal => return if a == 0 { 1 } else { 2 },
            Ordering::Less => a += 1,
            Ordering::Greater => b -= 1,
        }
    }
    // Nije jedan, nisu dva i ne moraju četiri.
    3
}
