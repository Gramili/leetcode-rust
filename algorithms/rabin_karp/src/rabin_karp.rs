//! Rabin-Karp: prozor je broj u nasumičnoj osnovi, po prostom modulu.
//! Vreme O(n + k · m) u proseku bez pogodaka, dodatna memorija O(k).

use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

/// Prost broj 2^61 - 1. Proizvod dva ostatka staje u u128.
const MOD: u64 = (1 << 61) - 1;

pub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let text = text.as_bytes();
    let m = words.first().map_or(0, |word| word.len());
    assert!(words.iter().all(|word| word.len() == m), "ista dužina");
    let mut found = Vec::new();
    if m == 0 || m > text.len() {
        return found;
    }
    // Osnova se bira pri svakom pozivu, da niko ne može da namesti slova.
    // Veća je od svakog bajta i manja od modula.
    let base = 256 + RandomState::new().hash_one(0) % (MOD - 256);
    let hash_of = |part: &[u8]| part.iter().fold(0, |h, &b| push(h, base, b));

    // Heš je već dobro izmešan broj, pa mu ne treba još jedno heširanje:
    // njegovi najniži bitovi su odmah mesto u tabeli.
    let mask = (words.len() * 4).next_power_of_two() - 1;
    let mut slots = vec![Vec::new(); mask + 1];
    let mut hashes = Vec::new();
    for (w, word) in words.iter().enumerate() {
        let hash = hash_of(word.as_bytes());
        hashes.push(hash);
        slots[hash as usize & mask].push(w);
    }

    // Prvo slovo prozora vredi osnova na m - 1. Za svaki bajt se unapred
    // zapiše koliko treba dodati da bi njegov udeo nestao.
    let top = (1..m).fold(1, |power, _| push(power, base, 0));
    let mut gone = [0; 256];
    for (byte, cancel) in (0..=u8::MAX).zip(&mut gone) {
        *cancel = MOD - push(top, u64::from(byte), 0);
    }

    // Samo se prvi prozor računa od početka.
    let mut hash = hash_of(&text[..m]);
    for (start, window) in text.windows(m).enumerate() {
        for &w in &slots[hash as usize & mask] {
            // Isti broj je samo sumnja, a pogodak potvrđuju slova.
            if hashes[w] == hash && window == words[w].as_bytes() {
                found.push((start, w));
            }
        }
        if let Some(&next) = text.get(start + m) {
            let without = hash + gone[usize::from(window[0])];
            hash = push(without, base, next);
        }
    }
    found
}

/// Ostatak broja hash · base + byte po modulu 2^61 - 1, bez deljenja.
fn push(hash: u64, base: u64, byte: u8) -> u64 {
    let wide = u128::from(hash) * u128::from(base) + u128::from(byte);
    // 2^61 daje ostatak 1, pa se gornji bitovi samo dodaju na donje.
    let once = (wide as u64 & MOD) + (wide >> 61) as u64;
    let twice = (once & MOD) + (once >> 61);
    if twice >= MOD { twice - MOD } else { twice }
}
