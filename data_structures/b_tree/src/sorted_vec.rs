//! Uređen niz sa binarnom pretragom.
#[derive(Default)]
pub struct SortedVec {
    keys: Vec<i32>,
}

impl SortedVec {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn contains(&self, key: i32) -> bool {
        // Svaki korak odbaci polovinu onoga što je ostalo.
        self.keys.binary_search(&key).is_ok()
    }

    /// Vraća `false` ako ključ već postoji.
    pub fn insert(&mut self, key: i32) -> bool {
        match self.keys.binary_search(&key) {
            Ok(_) => false,
            // `Err` nosi mesto na koje ključ treba da dođe.
            Err(at) => {
                // Svi veći ključevi se pomeraju za jedno mesto udesno.
                self.keys.insert(at, key);
                true
            }
        }
    }

    /// Ključevi od najmanjeg do najvećeg.
    pub fn to_vec(&self) -> Vec<i32> {
        self.keys.clone()
    }
}
