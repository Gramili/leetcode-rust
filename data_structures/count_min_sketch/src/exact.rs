//! Tačan broj za svaku reč: `HashMap` čuva i reč i njen brojač.
//! Dodavanje i pitanje O(dužina reči), memorija po svakoj različitoj reči.

use std::collections::HashMap;

#[derive(Default)]
pub struct Counter {
    counts: HashMap<String, u64>,
}

impl Counter {
    pub fn add(&mut self, word: &str) {
        if let Some(count) = self.counts.get_mut(word) {
            *count += 1;
            return;
        }
        // Prvi put viđena reč mora da se sačuva cela.
        self.counts.insert(word.to_string(), 1);
    }

    /// Povlači jedno ranije dodavanje iste reči.
    pub fn remove(&mut self, word: &str) {
        if let Some(count) = self.counts.get_mut(word) {
            *count -= 1;
            if *count == 0 {
                self.counts.remove(word);
            }
        }
    }

    pub fn count(&self, word: &str) -> u64 {
        self.counts.get(word).copied().unwrap_or(0)
    }
}
