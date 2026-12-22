use std::collections::HashSet;

/// Tačan skup: pamti svaku reč celu.
#[derive(Default)]
pub struct Seen {
    words: HashSet<String>,
}

impl Seen {
    pub fn insert(&mut self, word: &str) {
        // Reč se kopira, jer skup mora da bude njen vlasnik.
        self.words.insert(word.to_string());
    }

    /// Uvek tačan odgovor, jer se poredi sama reč.
    pub fn contains(&self, word: &str) -> bool {
        self.words.contains(word)
    }
}
