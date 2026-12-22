//! Tačan broj različitih: skup svih viđenih reči. Dodavanje O(dužina reči),
//! memorija O(sve različite reči).

use std::collections::HashSet;

#[derive(Default)]
pub struct Counter {
    seen: HashSet<String>,
}

impl Counter {
    pub fn add(&mut self, word: &str) {
        // Kopija se pravi samo za reč koja još nije u skupu.
        if !self.seen.contains(word) {
            self.seen.insert(word.to_string());
        }
    }

    pub fn count(&self) -> f64 {
        self.seen.len() as f64
    }

    pub fn merge(&mut self, other: &Counter) {
        self.seen.extend(other.seen.iter().cloned());
    }
}
