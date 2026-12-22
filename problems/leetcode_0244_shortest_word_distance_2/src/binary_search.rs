//! Isti indeks, a za svako mesto ređe reči polovi se spisak češće.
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
        // polovi se duži: tamo je ušteda
        let (short, long) = if a.len() <= b.len() { (a, b) } else { (b, a) };
        let mut best = i32::MAX;
        for &place in short {
            // koliko mesta češće reči je levo od ovog
            let at = long.partition_point(|&p| p < place);
            // najbliže je ili poslednje levo, ili prvo desno
            if at > 0 {
                best = best.min(place - long[at - 1]);
            }
            if at < long.len() {
                best = best.min(long[at] - place);
            }
        }
        best
    }
}
