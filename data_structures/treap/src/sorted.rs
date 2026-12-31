//! Uređen niz: k-ti po redu je samo mesto u nizu, a dodavanje i brisanje
//! pomeraju sve iza njega.
//! kth O(1), contains O(log n), insert O(n), remove O(n).

#[derive(Default)]
pub struct Sorted {
    /// Uvek od najmanjeg do najvećeg, bez ponavljanja.
    keys: Vec<i32>,
}

impl Sorted {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn len(&self) -> usize {
        self.keys.len()
    }

    pub fn is_empty(&self) -> bool {
        self.keys.is_empty()
    }

    pub fn contains(&self, key: i32) -> bool {
        self.keys.binary_search(&key).is_ok()
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        // `Err` nosi mesto na koje bi ključ trebalo da dođe.
        let Err(at) = self.keys.binary_search(&key) else {
            return false;
        };
        // Svi veći se pomere za jedno mesto udesno.
        self.keys.insert(at, key);
        true
    }

    /// Vraća `false` ako ključa nema.
    pub fn remove(&mut self, key: i32) -> bool {
        let Ok(at) = self.keys.binary_search(&key) else {
            return false;
        };
        // Svi veći se vrate za jedno mesto ulevo.
        self.keys.remove(at);
        true
    }

    /// Ključ koji ima tačno `k` manjih od sebe.
    pub fn kth(&self, k: usize) -> Option<i32> {
        self.keys.get(k).copied()
    }

    /// Koliko je ključeva manjih od `key`.
    pub fn rank(&self, key: i32) -> usize {
        self.keys.partition_point(|&other| other < key)
    }

    pub fn to_vec(&self) -> Vec<i32> {
        self.keys.clone()
    }
}
