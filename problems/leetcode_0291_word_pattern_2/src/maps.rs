//! Vraćanje unazad: slovo dobije reč čim naiđe, a sukob odmah prekida granu.
//! Vreme O(n · 2ⁿ), dodatna memorija O(m), za tekst dužine n i obrazac dužine m.

use std::collections::{HashMap, HashSet};

pub fn word_pattern_match(pattern: String, s: String) -> bool {
    fn fits<'a>(
        pattern: &[u8],
        s: &'a str,
        word_of: &mut HashMap<u8, &'a str>,
        taken: &mut HashSet<&'a str>,
    ) -> bool {
        let Some((&letter, rest)) = pattern.split_first() else {
            // Slova su potrošena; i tekst mora da bude.
            return s.is_empty();
        };
        // Poznato slovo nema izbora: tekst mora da počne njegovom rečju.
        if let Some(&word) = word_of.get(&letter) {
            return match s.strip_prefix(word) {
                Some(tail) => fits(rest, tail, word_of, taken),
                None => false,
            };
        }
        // Novo slovo: svaki početak ostatka je mogući kandidat.
        for end in 1..=s.len() {
            let word = &s[..end];
            // `insert` vrati false kad reč već pripada drugom slovu.
            if !taken.insert(word) {
                continue;
            }
            word_of.insert(letter, word);
            if fits(rest, &s[end..], word_of, taken) {
                return true;
            }
            // Nije uspelo: oba zapisa se brišu pre sledećeg pokušaja.
            word_of.remove(&letter);
            taken.remove(word);
        }
        false
    }

    fits(
        pattern.as_bytes(),
        &s,
        &mut HashMap::new(),
        &mut HashSet::new(),
    )
}
