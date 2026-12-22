//! Mapa: udaljenost svakog slova od prvog je ključ, a spisak reči vrednost.
//! Vreme O(k · n), dodatna memorija O(k · n). Ovo je izabrano rešenje.

use std::collections::HashMap;

pub fn group_strings(strings: Vec<String>) -> Vec<Vec<String>> {
    type Groups = HashMap<Vec<u8>, Vec<String>>;
    // Grupa nema više nego reči, pa mapa odmah dobija dovoljno mesta i ne
    // mora da se širi i premešta.
    let mut groups = Groups::with_capacity(strings.len());

    for word in strings {
        // Kao da je reč vraćena unazad dok joj prvo slovo ne postane a.
        // Prvo se dodaje 26, jer u8 ne sme da padne ispod nule.
        let first = word.bytes().next().unwrap_or(b'a');
        let distance = |letter| (letter + 26 - first) % 26;
        let key = word.bytes().map(distance).collect();

        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.
        groups.entry(key).or_default().push(word);
    }

    // Ključevi su poslužili. Rezultat su samo spiskovi.
    groups.into_values().collect()
}
