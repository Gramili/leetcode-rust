//! Svaka sačuvana verzija je cela kopija mape.

use std::collections::HashMap;
use std::hash::Hash;

pub struct History<K, V> {
    pub now: HashMap<K, V>,
    saved: Vec<HashMap<K, V>>,
}

impl<K: Hash + Eq + Clone, V: Clone> History<K, V> {
    pub fn new(now: HashMap<K, V>) -> Self {
        let saved = Vec::new();
        Self { now, saved }
    }

    /// Čuva sadašnje stanje i vraća redni broj te verzije.
    pub fn save(&mut self) -> usize {
        // Kopira se cela tabela, zajedno sa praznim mestima.
        self.saved.push(self.now.clone());
        self.saved.len() - 1
    }

    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        // Sačuvane verzije su posebne tabele, pa ih ovo ne dira.
        self.now.insert(key, value)
    }

    pub fn remove(&mut self, key: &K) -> Option<V> {
        self.now.remove(key)
    }

    /// Čita iz sačuvane verzije.
    pub fn get_at(&self, version: usize, key: &K) -> Option<&V> {
        self.saved.get(version)?.get(key)
    }

    /// Nastavlja od stare verzije; ona i dalje ostaje sačuvana.
    pub fn restore(&mut self, version: usize) {
        self.now = self.saved[version].clone();
    }

    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.
    pub fn forget(&mut self) {
        self.saved.clear();
    }
}
