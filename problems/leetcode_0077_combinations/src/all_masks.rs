//! Sve maske: prođi kroz svih 2ⁿ podskupova i zadrži one sa k članova.
//! Vreme O(2ⁿ + k · K), dodatna memorija O(1); K je broj kombinacija.

pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    // Broj kombinacija „n nad k“. Posle svakog koraka je ceo broj, jer je
    // tada tačno „n nad i + 1“. Mesto se zato zauzima jednom, unapred.
    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));
    let mut found = Vec::with_capacity(count as usize);

    // Svaka maska od n bitova je jedan podskup: bit x - 1 kaže da li je
    // broj x izabran.
    for mask in 0_u32..1 << n {
        // Podskup je kombinacija od k brojeva ako ima tačno k jedinica.
        // Sve ostale maske su uzaludan posao.
        if mask.count_ones() == k as u32 {
            let mut combo = Vec::with_capacity(k as usize);
            // Broj ulazi ako je njegov bit jednak 1.
            combo.extend((1..=n).filter(|x| mask >> (x - 1) & 1 == 1));
            found.push(combo);
        }
    }
    found
}
