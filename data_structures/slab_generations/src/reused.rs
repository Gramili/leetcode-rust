//! `Vec<Option<T>>` koji mesta koristi ponovo, a ključ je samo broj mesta.
//! Brzo i štedljivo, ali stari ključ tiho pokazuje na tuđ podatak.

pub type Key = usize;

pub struct Store<T> {
    slots: Vec<Option<T>>,
    /// Prazna mesta; poslednje ispražnjeno se prvo popunjava.
    free: Vec<usize>,
}

impl<T> Default for Store<T> {
    fn default() -> Self {
        Self {
            slots: Vec::new(),
            free: Vec::new(),
        }
    }
}

impl<T> Store<T> {
    pub fn insert(&mut self, value: T) -> Key {
        if let Some(at) = self.free.pop() {
            // Mesto je opet zauzeto, a njegov broj je isti kao pre.
            self.slots[at] = Some(value);
            return at;
        }
        self.slots.push(Some(value));
        self.slots.len() - 1
    }

    pub fn get(&self, key: Key) -> Option<&T> {
        // Odgovara na pitanje „ko je ovde sada“, a ne „ko je bio“.
        self.slots.get(key)?.as_ref()
    }

    pub fn remove(&mut self, key: Key) -> Option<T> {
        let value = self.slots.get_mut(key)?.take()?;
        self.free.push(key);
        Some(value)
    }

    pub fn iter(&self) -> impl Iterator<Item = &T> {
        self.slots.iter().flatten()
    }
}
