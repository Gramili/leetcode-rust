//! Jedan Vec parova, poređanih od najdavnije do najskorije korišćenog.

pub struct LRUCache {
    // Parovi (ključ, vrednost); na kraju je najskorije korišćen.
    entries: Vec<(i32, i32)>,
    capacity: usize,
}

impl LRUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        LRUCache {
            entries: Vec::with_capacity(capacity),
            capacity,
        }
    }

    pub fn get(&mut self, key: i32) -> i32 {
        // Traži se od kraja: skoro korišćeni ključevi se nađu brže.
        let found = self.entries.iter().rposition(|&(k, _)| k == key);
        let Some(at) = found else {
            return -1;
        };
        // Pogodak se seli na kraj, jer je sada najskorije korišćen.
        let entry = self.entries.remove(at);
        self.entries.push(entry);
        entry.1
    }

    pub fn put(&mut self, key: i32, value: i32) {
        let old = self.entries.iter().rposition(|&(k, _)| k == key);
        if let Some(at) = old {
            // Ključ već postoji: stari par se vadi, a novi ide na kraj.
            self.entries.remove(at);
        } else if self.entries.len() == self.capacity {
            // Pun keš: izbacuje se prvi par, najdavnije korišćen.
            self.entries.remove(0);
        }
        self.entries.push((key, value));
    }
}
