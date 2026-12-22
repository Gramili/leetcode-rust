/// Parovi poređani po upotrebi: na kraju je poslednji korišćen.
pub struct Cache {
    entries: Vec<(u64, u64)>,
    capacity: usize,
}

impl Cache {
    pub fn new(capacity: usize) -> Cache {
        assert!(capacity > 0);
        Cache {
            entries: Vec::with_capacity(capacity),
            capacity,
        }
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Nađe par i preseli ga na kraj; svi iza njega se pomere levo.
    fn touch(&mut self, key: u64) -> bool {
        // Od kraja: skoro korišćen ključ se nađe brže.
        let Some(at) = self.entries.iter().rposition(|e| e.0 == key) else {
            return false;
        };
        self.entries[at..].rotate_left(1);
        true
    }

    pub fn get(&mut self, key: u64) -> Option<u64> {
        if !self.touch(key) {
            return None;
        }
        self.entries.last().map(|e| e.1)
    }

    /// Vraća par koji je izbačen, ako je keš bio pun.
    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {
        if self.touch(key) {
            self.entries.last_mut()?.1 = value;
            return None;
        }
        let full = self.entries.len() == self.capacity;
        // Najstariji je prvi, pa se pomera ceo niz.
        let oldest = full.then(|| self.entries.remove(0));
        self.entries.push((key, value));
        oldest
    }

    /// Ključevi od najstarijeg ka poslednjem korišćenom.
    pub fn keys(&self) -> Vec<u64> {
        self.entries.iter().map(|e| e.0).collect()
    }
}
