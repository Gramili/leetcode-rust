//! Bez stabla: svaki početak svake reči je svoj ključ u mapi. Pitanje je
//! jedno čitanje, ali se isti tekst čuva mnogo puta.

use std::collections::HashMap;

#[derive(Default)]
pub struct Trie {
    /// Početak → da li je i sam ubačena reč.
    starts: HashMap<String, bool>,
}

impl Trie {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, word: String) {
        // Svi početci kraći od cele reči, od praznog. Onaj koji već
        // postoji se ne dira: možda je ranije ubačen kao reč.
        for end in 0..word.len() {
            if !self.starts.contains_key(&word[..end]) {
                self.starts.insert(word[..end].to_string(), false);
            }
        }
        // Cela reč: ovo sme da prepiše false.
        self.starts.insert(word, true);
    }

    pub fn search(&self, word: String) -> bool {
        // Nema ključa, ili ga ima samo kao početak: oba su false.
        self.starts.get(&word) == Some(&true)
    }

    pub fn starts_with(&self, prefix: String) -> bool {
        self.starts.contains_key(&prefix)
    }
}
