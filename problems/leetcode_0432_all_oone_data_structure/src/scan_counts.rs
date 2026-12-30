//! Samo mapa ključ -> broj. Najveći i najmanji se traže tek kad neko pita.
use std::collections::HashMap;

pub struct AllOne {
    counts: HashMap<String, i32>,
}

impl AllOne {
    pub fn new() -> Self {
        AllOne {
            counts: HashMap::new(),
        }
    }

    pub fn inc(&mut self, key: String) {
        // Nov ključ kreće od nule, pa odmah postaje jedan.
        *self.counts.entry(key).or_insert(0) += 1;
    }

    pub fn dec(&mut self, key: String) {
        let Some(count) = self.counts.get_mut(&key) else {
            return;
        };
        *count -= 1;
        // Ključ sa brojem nula ne sme da ostane: bio bi najmanji.
        if *count == 0 {
            self.counts.remove(&key);
        }
    }

    pub fn get_max_key(&self) -> String {
        // Redosled u mapi ne znači ništa, pa se gleda svaki par.
        let best = self.counts.iter().max_by_key(|&(_, &count)| count);
        best.map_or(String::new(), |(key, _)| key.clone())
    }

    pub fn get_min_key(&self) -> String {
        let best = self.counts.iter().min_by_key(|&(_, &count)| count);
        best.map_or(String::new(), |(key, _)| key.clone())
    }
}

impl Default for AllOne {
    fn default() -> Self {
        Self::new()
    }
}
