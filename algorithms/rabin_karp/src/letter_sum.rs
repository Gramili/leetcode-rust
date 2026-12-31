//! Kotrljajući zbir slova: broj prozora se popravlja u dva koraka, ali
//! redosled slova ne učestvuje. Vreme O(n · k · m) u najgorem slučaju,
//! dodatna memorija O(k).

use std::collections::HashMap;

pub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let text = text.as_bytes();
    let m = words.first().map_or(0, |word| word.len());
    assert!(words.iter().all(|word| word.len() == m), "ista dužina");
    let mut found = Vec::new();
    if m == 0 || m > text.len() {
        return found;
    }
    let sum_of = |part: &[u8]| part.iter().map(|&b| b as u64).sum::<u64>();

    // Reči sa istim zbirom dele ključ, a takvih ume da bude mnogo.
    let mut by_sum: HashMap<u64, Vec<usize>> = HashMap::new();
    for (w, word) in words.iter().enumerate() {
        by_sum.entry(sum_of(word.as_bytes())).or_default().push(w);
    }

    let mut sum = sum_of(&text[..m]);
    for (start, window) in text.windows(m).enumerate() {
        for &w in by_sum.get(&sum).into_iter().flatten() {
            // Isti zbir imaju i kosa i soka, pa slova moraju da se provere.
            if window == words[w].as_bytes() {
                found.push((start, w));
            }
        }
        // Jedno slovo ulazi, jedno izlazi; kod poslednjeg prozora nema šta.
        if let Some(&next) = text.get(start + m) {
            sum = sum + u64::from(next) - u64::from(window[0]);
        }
    }
    found
}
