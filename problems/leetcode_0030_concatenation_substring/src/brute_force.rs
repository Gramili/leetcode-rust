//! Gruba sila: iz svakog početka prebroj reči i stani na prvoj suvišnoj.
//! Vreme O(m · n), dodatna memorija O(m).

use std::collections::HashMap;

pub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {
    let (text, size) = (s.as_bytes(), words[0].len());
    let total = size * words.len();

    // Koliko puta se svaka reč traži. Ista reč sme da bude data više puta.
    let mut need: HashMap<&[u8], usize> = HashMap::new();
    for word in &words {
        *need.entry(word.as_bytes()).or_insert(0) += 1;
    }

    let mut found = Vec::new();
    // Svaki deo teksta dovoljno dug da u njega stanu sve reči.
    for (start, window) in text.windows(total).enumerate() {
        let mut seen = HashMap::new();
        let fits = window.chunks_exact(size).all(|word| {
            let count = seen.entry(word).or_insert(0);
            *count += 1;
            // Nepoznata reč se traži nula puta, pa je odmah suvišna.
            *count <= need.get(word).copied().unwrap_or(0)
        });
        // Reči je tačno koliko treba, a nijedna nije suvišna: sve su tu.
        if fits {
            found.push(start as i32);
        }
    }
    found
}
