//! Slab sa generacijama: mesto se koristi ponovo, a ključ uz broj mesta
//! pamti i koji po redu stanar je njegov.
//! Sve tri operacije O(1), a mesta ima koliko i najviše zapisa odjednom.

/// 8 bajtova. Polja su privatna, pa ključ može da izda samo `insert`.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct Key {
    index: u32,
    generation: u32,
}

enum State<T> {
    Full(T),
    /// Prazno mesto umesto vrednosti čuva broj sledećeg praznog.
    Free(u32),
}

struct Slot<T> {
    /// Koliko puta je mesto do sada ispražnjeno.
    generation: u32,
    state: State<T>,
}

pub struct Slab<T> {
    slots: Vec<Slot<T>>,
    /// Prvo prazno mesto, ili `END` kad ih nema.
    head: u32,
}

const END: u32 = u32::MAX;

impl<T> Default for Slab<T> {
    fn default() -> Self {
        Self {
            slots: Vec::new(),
            head: END,
        }
    }
}

impl<T> Slab<T> {
    pub fn insert(&mut self, value: T) -> Key {
        let index = self.head;
        if let Some(slot) = self.slots.get_mut(index as usize) {
            // Početak lanca se pomera na sledeće prazno mesto.
            if let State::Free(next) = slot.state {
                self.head = next;
            }
            slot.state = State::Full(value);
            let generation = slot.generation;
            return Key { index, generation };
        }
        // Praznih nema, pa se dodaje novo mesto, sa generacijom 0.
        let index = self.slots.len() as u32;
        assert!(index < END, "sva mesta su potrošena");
        let state = State::Full(value);
        self.slots.push(Slot {
            generation: 0,
            state,
        });
        Key {
            index,
            generation: 0,
        }
    }

    pub fn get(&self, key: Key) -> Option<&T> {
        let slot = self.slots.get(key.index as usize)?;
        match &slot.state {
            // Vrednost se daje samo onome čiji je to stanar.
            State::Full(v) if slot.generation == key.generation => Some(v),
            _ => None,
        }
    }

    pub fn remove(&mut self, key: Key) -> Option<T> {
        // Ista provera kao pri čitanju: star ključ ne briše ništa.
        self.get(key)?;
        let slot = &mut self.slots[key.index as usize];
        let empty = State::Free(self.head);
        let old = std::mem::replace(&mut slot.state, empty);
        // Od ovog reda nijedan ranije izdat ključ više ne važi.
        if let Some(next) = slot.generation.checked_add(1) {
            slot.generation = next;
            self.head = key.index;
        }
        // Ako su generacije potrošene, mesto se više ne nudi nikome.
        match old {
            State::Full(value) => Some(value),
            State::Free(_) => None,
        }
    }

    pub fn iter(&self) -> impl Iterator<Item = &T> {
        self.slots.iter().filter_map(|slot| match &slot.state {
            State::Full(value) => Some(value),
            State::Free(_) => None,
        })
    }
}
