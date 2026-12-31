//! Uređen niz: binarna pretraga nađe sledećeg, a upis pomera ostale.
#[derive(Default)]
pub struct Sorted {
    values: Vec<u32>,
}

impl Sorted {
    /// Najmanji član koji nije manji od `from`.
    pub fn next(&self, from: u32) -> Option<u32> {
        let at = self.values.partition_point(|&value| value < from);
        // Ako su svi manji, `at` je iza kraja, i odgovora nema.
        self.values.get(at).copied()
    }

    /// Vraća `false` ako je broj već u skupu.
    pub fn insert(&mut self, value: u32) -> bool {
        let Err(at) = self.values.binary_search(&value) else {
            return false;
        };
        // Svi veći se pomeraju za jedno mesto.
        self.values.insert(at, value);
        true
    }

    /// Vraća `false` ako broja nije ni bilo.
    pub fn remove(&mut self, value: u32) -> bool {
        let Ok(at) = self.values.binary_search(&value) else {
            return false;
        };
        self.values.remove(at);
        true
    }
}
