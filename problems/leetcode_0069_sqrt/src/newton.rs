//! Njutnova metoda: prosek pretpostavke i količnika x / pretpostavka.
//! Vreme O(log log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn my_sqrt(x: i32) -> i32 {
    // Nula nema najviši bit, pa ilog2 za nju ne postoji.
    if x == 0 {
        return 0;
    }

    // Binarni zapis sa 2k ili 2k - 1 cifara ima broj manji od 4^k. Koren
    // je zato manji od 2^k, ali ne i od njegove polovine.
    let k = (x.ilog2() + 1).div_ceil(2);

    // Prvi Njutnov korak, od pretpostavke 2^k. Deljenje stepenom dvojke
    // je pomeranje, pa ovaj korak skoro ništa ne košta.
    let mut root = ((1 << k) + (x >> k)) / 2;

    // Ako je root prevelik, x / root je premalo, i koren je između njih.
    // Prosek je mnogo bliži od oba: tačnih cifara je svaki put duplo
    // više. Za 31 bit su tri koraka uvek dovoljna, pa uslova nema.
    for _ in 0..3 {
        root = (root + x / root) / 2;
    }

    // Zaokruživanje ume da ostavi broj za jedan veći. Kvadrat 46341 ne
    // staje u i32, pa se proverava u i64.
    let wide = i64::from(root);
    root - i32::from(wide * wide > i64::from(x))
}
