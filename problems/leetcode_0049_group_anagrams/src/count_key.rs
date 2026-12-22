//! Mapa: broj pojavljivanja svakog slova je ključ, spisak reči vrednost.
//! Vreme O(k · n), dodatna memorija O(n). Ovo je izabrano rešenje.

use std::collections::HashMap;

pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {
    // Ključ je niz stalne veličine, pa se za njega ne zauzima memorija.
    // Reč ima najviše 100 slova, i svaki brojač staje u jedan bajt.
    let mut groups: HashMap<[u8; 26], Vec<String>> = HashMap::new();

    for word in strs {
        // Ista slova, isti broj puta: to je tačno ono što čini anagram.
        let mut count = [0_u8; 26];
        for letter in word.bytes() {
            count[usize::from(letter - b'a')] += 1;
        }

        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.
        groups.entry(count).or_default().push(word);
    }

    // Ključevi su poslužili. Rezultat su samo spiskovi.
    groups.into_values().collect()
}
