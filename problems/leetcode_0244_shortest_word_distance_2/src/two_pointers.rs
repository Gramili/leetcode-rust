//! Indeks reč → mesta, a upit hoda kroz dva spiska uporedo.
use std::collections::HashMap;

pub struct WordDistance {
    places: HashMap<String, Vec<i32>>,
}

impl WordDistance {
    pub fn new(words_dict: Vec<String>) -> Self {
        let mut places: HashMap<String, Vec<i32>> = HashMap::new();
        for (i, word) in words_dict.into_iter().enumerate() {
            // čita se redom, pa je svaki spisak mesta odmah uređen
            places.entry(word).or_default().push(i as i32);
        }
        WordDistance { places }
    }

    pub fn shortest(&self, word1: String, word2: String) -> i32 {
        let (a, b) = (&self.places[&word1], &self.places[&word2]);
        let (mut i, mut j) = (0, 0);
        let mut best = i32::MAX;
        while i < a.len() && j < b.len() {
            best = best.min((a[i] - b[j]).abs());
            // manje mesto je sa ovim već dalo svoje najbolje rastojanje
            if a[i] < b[j] {
                i += 1;
            } else {
                j += 1;
            }
        }
        best
    }
}
