//! Gosperov postupak: sa maske od k jedinica pravo na sledeću takvu.
//! Vreme O(k · K), dodatna memorija O(1); K je broj kombinacija.

pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.
    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));
    let mut found = Vec::with_capacity(count as usize);

    // Najmanja maska sa k jedinica: sve su na desnom kraju. Bit x - 1
    // znači da je izabran broj x.
    let mut mask = (1_u32 << k) - 1;
    while mask < 1 << n {
        // Prepiši maskom izabrane brojeve, od najmanjeg.
        let mut combo = Vec::with_capacity(k as usize);
        let mut rest = mask;
        while rest != 0 {
            combo.push(rest.trailing_zeros() as i32 + 1);
            // Ugasi najnižu jedinicu.
            rest &= rest - 1;
        }
        found.push(combo);

        // Sabiranje najniže jedinice gasi celu najnižu grupu jedinica, a
        // prenos pali prvu nulu iznad nje.
        let shift = mask.trailing_zeros();
        let moved = mask + (1 << shift);
        // Bitovi koji su se promenili: grupa i ta nula. Jedna jedinica je
        // otišla gore, pa ih na desni kraj treba vratiti dve manje.
        mask = moved | (mask ^ moved) >> (shift + 2);
    }
    found
}
