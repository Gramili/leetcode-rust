//! Uređen niz: ključevi u jednom nizu, a vrednosti na istim mestima drugog.
#[derive(Default)]
pub struct SortedVec {
    keys: Vec<u32>,
    values: Vec<u64>,
}

impl SortedVec {
    pub fn get(&self, key: u32) -> Option<u64> {
        let at = self.keys.binary_search(&key).ok()?;
        Some(self.values[at])
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {
        match self.keys.binary_search(&key) {
            Ok(at) => Some(std::mem::replace(&mut self.values[at], value)),
            Err(at) => {
                // Sve iza tog mesta se pomera, i to u oba niza.
                self.keys.insert(at, key);
                self.values.insert(at, value);
                None
            }
        }
    }

    /// Zapisi sa ključem od `from` do `to`, uključujući oba: isečak
    /// ključeva i isečak njihovih vrednosti.
    pub fn range(&self, from: u32, to: u32) -> (&[u32], &[u64]) {
        // Dve granice, a između njih nema više šta da se traži.
        let start = self.keys.partition_point(|&key| key < from);
        let len = self.keys[start..].partition_point(|&key| key <= to);
        let inside = start..start + len;
        (&self.keys[inside.clone()], &self.values[inside])
    }
}
