//! Heš tabela sa rečima kao ključevima: svaki prozor se u njoj potraži.
//! Vreme O((n + k) · m) u proseku, dodatna memorija O(k).

use std::collections::HashMap;

pub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let text = text.as_bytes();
    let m = words.first().map_or(0, |word| word.len());
    assert!(words.iter().all(|word| word.len() == m), "ista dužina");
    let mut found = Vec::new();
    if m == 0 || m > text.len() {
        return found;
    }
    // Ista reč može da bude zadata dvaput, pa ključ čuva spisak brojeva.
    let mut places: HashMap<&[u8], Vec<usize>> = HashMap::new();
    for (w, word) in words.iter().enumerate() {
        places.entry(word.as_bytes()).or_default().push(w);
    }
    for (start, window) in text.windows(m).enumerate() {
        // Broj reči više nije bitan, ali tabela za svako traženje pročita
        // svih m slova prozora, od početka.
        if let Some(same) = places.get(window) {
            found.extend(same.iter().map(|&w| (start, w)));
        }
    }
    found
}
