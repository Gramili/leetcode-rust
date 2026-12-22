//! `Vec<Option<T>>` koji samo raste: obrisano mesto ostaje prazno zauvek.
//! Sve tri operacije O(1), a memorija raste sa brojem svih upisa.

pub type Key = usize;

pub struct Store<T> {
    slots: Vec<Option<T>>,
}

impl<T> Default for Store<T> {
    fn default() -> Self {
        Self { slots: Vec::new() }
    }
}

impl<T> Store<T> {
    pub fn insert(&mut self, value: T) -> Key {
        // Uvek na kraj, pa isti broj nikad ne dobiju dva zapisa.
        self.slots.push(Some(value));
        self.slots.len() - 1
    }

    pub fn get(&self, key: Key) -> Option<&T> {
        self.slots.get(key)?.as_ref()
    }

    pub fn remove(&mut self, key: Key) -> Option<T> {
        // Vrednost odlazi, a prazno mesto ostaje u nizu.
        self.slots.get_mut(key)?.take()
    }

    pub fn iter(&self) -> impl Iterator<Item = &T> {
        // Prolazi se i kroz sva prazna mesta.
        self.slots.iter().flatten()
    }
}
