//! Mapa: sređena slova reči su ključ, a spisak reči vrednost.
//! Vreme O(k · n · log k), dodatna memorija O(k · n).

use std::collections::HashMap;

pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {
    let mut groups: HashMap<Vec<u8>, Vec<String>> = HashMap::new();

    for word in strs {
        // Anagrami se razlikuju samo po redosledu slova. Kad se slova
        // poređaju po abecedi, ostane isti niz.
        let mut key = word.as_bytes().to_vec();
        key.sort_unstable();

        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.
        groups.entry(key).or_default().push(word);
    }

    // Ključevi su poslužili. Rezultat su samo spiskovi.
    groups.into_values().collect()
}
