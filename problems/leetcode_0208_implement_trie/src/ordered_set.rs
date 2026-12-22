//! Reči u uređenom skupu. Sve sa istim početkom stoje jedna do druge, pa
//! je za početak dovoljno pogledati jednu: prvu koja nije manja od njega.

use std::collections::BTreeSet;
use std::ops::Bound::{Included, Unbounded};

#[derive(Default)]
pub struct Trie {
    words: BTreeSet<String>,
}

impl Trie {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, word: String) {
        // Tekst se ne kopira: skup preuzme onaj koji je stigao.
        self.words.insert(word);
    }

    pub fn search(&self, word: String) -> bool {
        self.words.contains(&word)
    }

    pub fn starts_with(&self, prefix: String) -> bool {
        // Opseg počinje od samog teksta koji se traži, i nema gornju
        // granicu. Uzima se samo prvi član.
        let from = (Included(prefix.as_str()), Unbounded);
        let first = self.words.range::<str, _>(from).next();
        // Ako ni on ne počinje tako, ne počinje nijedan.
        first.is_some_and(|word| word.starts_with(&prefix))
    }
}
