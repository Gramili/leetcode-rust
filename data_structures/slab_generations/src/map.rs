//! `HashMap` sa rednim brojem kao ključem: svaki zapis dobija nov broj.
//! Sve tri operacije O(1) prosečno, uz računanje heša u svakoj.

use std::collections::HashMap;

pub type Key = u64;

pub struct Store<T> {
    items: HashMap<Key, T>,
    /// Sledeći broj. Samo raste, pa se nijedan ne ponavlja.
    next: Key,
}

impl<T> Default for Store<T> {
    fn default() -> Self {
        Self {
            items: HashMap::new(),
            next: 0,
        }
    }
}

impl<T> Store<T> {
    pub fn insert(&mut self, value: T) -> Key {
        let key = self.next;
        self.next += 1;
        self.items.insert(key, value);
        key
    }

    pub fn get(&self, key: Key) -> Option<&T> {
        self.items.get(&key)
    }

    pub fn remove(&mut self, key: Key) -> Option<T> {
        self.items.remove(&key)
    }

    pub fn iter(&self) -> impl Iterator<Item = &T> {
        // Redosled nije zadat, i nije redosled upisa.
        self.items.values()
    }
}
