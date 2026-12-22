//! Koren bit po bit, bez množenja i deljenja, kao dug račun na papiru.
//! Vreme O(log n), dodatna memorija O(1).

pub fn my_sqrt(x: i32) -> i32 {
    // Deo broja x koji još nije pokriven kvadratom dosadašnjeg korena.
    let mut rest = x;
    // Dosadašnji koren, pomeren ulevo tako da odgovara mestu u kvadratu.
    let mut root = 0;

    // Bitovi korena od 2^15 do 2^0. U kvadratu oni vrede 4^15 do 4^0,
    // pa se uvek pomera za dva mesta.
    for place in (0..16).rev() {
        let bit = 1 << (2 * place);
        // Za toliko kvadrat poraste ako se ovaj bit korena uključi:
        // (r + b)^2 - r^2 = 2rb + b^2.
        let growth = root + bit;

        // Korak se radi na oba načina, a bira se bez skoka: ishodi su
        // nasumični, pa bi procesor svaki drugi put pogrešno pogodio.
        let fits = rest >= growth;
        rest -= if fits { growth } else { 0 };
        root = (root >> 1) + if fits { bit } else { 0 };
    }

    // Posle poslednjeg kruga je pomeranje potrošeno: ostaje sam koren.
    root
}
