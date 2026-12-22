use std::collections::HashMap;

struct Entry {
    value: u64,
    used: u64,
}

/// Uz svaku vrednost stoji kada je poslednji put korišćena.
pub struct Cache {
    entries: HashMap<u64, Entry>,
    capacity: usize,
    clock: u64,
}

impl Cache {
    pub fn new(capacity: usize) -> Cache {
        assert!(capacity > 0);
        Cache {
            entries: HashMap::with_capacity(capacity),
            capacity,
            clock: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    pub fn get(&mut self, key: u64) -> Option<u64> {
        // Sat ne meri vreme, nego broji naredbe.
        self.clock += 1;
        let entry = self.entries.get_mut(&key)?;
        entry.used = self.clock;
        Some(entry.value)
    }

    /// Vraća par koji je izbačen, ako je keš bio pun.
    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {
        self.clock += 1;
        let used = self.clock;
        if let Some(entry) = self.entries.get_mut(&key) {
            *entry = Entry { value, used };
            return None;
        }
        let full = self.entries.len() == self.capacity;
        let oldest = if full { self.evict() } else { None };
        self.entries.insert(key, Entry { value, used });
        oldest
    }

    /// Najmanji broj ima najstariji, a nađe se tek pregledom svih.
    fn evict(&mut self) -> Option<(u64, u64)> {
        let (&key, _) = self.entries.iter().min_by_key(|(_, e)| e.used)?;
        let entry = self.entries.remove(&key)?;
        Some((key, entry.value))
    }

    /// Ključevi od najstarijeg ka poslednjem korišćenom.
    pub fn keys(&self) -> Vec<u64> {
        let mut keys: Vec<u64> = self.entries.keys().copied().collect();
        keys.sort_by_key(|k| self.entries[k].used);
        keys
    }
}
