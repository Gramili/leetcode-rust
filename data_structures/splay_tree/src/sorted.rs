//! Uređen niz: polovljenje svaki put ide istim putem, ma koliko se neki
//! ključ često tražio.
//! contains O(log n) uvek, insert O(n), remove O(n).

#[derive(Default)]
pub struct Sorted {
    /// Uvek od najmanjeg do najvećeg, bez ponavljanja.
    keys: Vec<i32>,
}

impl Sorted {
    pub fn new() -> Self {
        Self::default()
    }

    /// Dovoljno je `&self`: pretraga ništa ne menja.
    pub fn contains(&self, key: i32) -> bool {
        let (mut low, mut high) = (0, self.keys.len());
        while low < high {
            let middle = low + (high - low) / 2;
            if self.keys[middle] == key {
                return true;
            }
            // Druga polovina otpada cela.
            if self.keys[middle] < key {
                low = middle + 1;
            } else {
                high = middle;
            }
        }
        false
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        let at = self.keys.partition_point(|&other| other < key);
        let new = self.keys.get(at) != Some(&key);
        if new {
            // Svi veći se pomere za jedno mesto udesno.
            self.keys.insert(at, key);
        }
        new
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        let found = self.keys.binary_search(&key);
        found.map(|at| self.keys.remove(at)).is_ok()
    }

    pub fn to_vec(&self) -> Vec<i32> {
        self.keys.clone()
    }
}
