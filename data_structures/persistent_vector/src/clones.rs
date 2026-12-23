//! Svaka sačuvana verzija je cela kopija niza.

pub struct History<T> {
    now: Vec<T>,
    saved: Vec<Vec<T>>,
}

impl<T: Clone> History<T> {
    pub fn new(items: Vec<T>) -> Self {
        let saved = Vec::new();
        Self { now: items, saved }
    }

    /// Čuva sadašnje stanje i vraća redni broj te verzije.
    pub fn save(&mut self) -> usize {
        // Prepisuju se svi elementi, i oni koji se neće promeniti.
        self.saved.push(self.now.clone());
        self.saved.len() - 1
    }

    /// Menja element. `false` ako tog mesta nema.
    pub fn set(&mut self, at: usize, value: T) -> bool {
        let Some(place) = self.now.get_mut(at) else {
            return false;
        };
        // Sačuvane verzije su posebni nizovi, pa ih ovo ne dira.
        *place = value;
        true
    }

    pub fn push(&mut self, value: T) {
        self.now.push(value);
    }

    pub fn now(&self) -> &[T] {
        &self.now
    }

    pub fn version(&self, version: usize) -> Option<&[T]> {
        self.saved.get(version).map(Vec::as_slice)
    }

    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.
    pub fn forget(&mut self) {
        self.saved.clear();
    }
}
