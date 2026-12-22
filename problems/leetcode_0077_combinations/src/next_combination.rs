//! Sledeća kombinacija: povećaj najdesniji broj koji može i složi ostatak.
//! Vreme O(k · K), dodatna memorija O(k); K je broj kombinacija.

pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.
    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));
    let mut found = Vec::with_capacity(count as usize);

    // Najmanja kombinacija po redu: 1, 2, ..., k.
    let mut combo: Vec<i32> = (1..=k).collect();
    let k = k as usize;
    loop {
        found.push(combo.clone());

        // Desno od mesta i ima još k - 1 - i mesta, i sva traže veći broj.
        // Na mestu i zato može da stoji najviše n - (k - 1 - i).
        let highest = |i: usize| n - (k - 1 - i) as i32;

        // Najdesnije mesto koje još nije na svojoj granici. Ako takvog
        // nema, ovo je bila poslednja kombinacija.
        let Some(i) = (0..k).rposition(|i| combo[i] < highest(i)) else {
            return found;
        };

        // Povećaj ga za jedan, a desno od njega stavi najmanje što sme:
        // uzastopne brojeve.
        combo[i] += 1;
        for j in i + 1..k {
            combo[j] = combo[j - 1] + 1;
        }
    }
}
