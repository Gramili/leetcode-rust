/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.
fn home(key: u64, bits: u32) -> usize {
    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize
}

#[derive(Clone)]
enum Slot {
    Empty,
    /// Trag: ovde je nešto bilo, pa potraga mora dalje.
    Deleted,
    Full(u64, u64),
}

/// Svi parovi su u samoj tabeli, jedan do drugog.
pub struct Map {
    slots: Vec<Slot>,
    bits: u32,
    len: usize,
    /// Puna mesta i tragovi zajedno; tragovi takođe usporavaju.
    used: usize,
}

impl Map {
    pub fn new() -> Map {
        Map {
            slots: vec![Slot::Empty; 8],
            bits: 3,
            len: 0,
            used: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    /// Mesto na kome je ključ. Potraga staje na prvom praznom.
    fn find(&self, key: u64) -> Option<usize> {
        let mask = self.slots.len() - 1;
        let mut at = home(key, self.bits);
        loop {
            match self.slots[at] {
                Slot::Empty => return None,
                Slot::Full(k, _) if k == key => return Some(at),
                // Tuđ ključ ili trag: pogledaj sledeće mesto.
                _ => at = (at + 1) & mask,
            }
        }
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        match self.slots[self.find(key)?] {
            Slot::Full(_, value) => Some(value),
            _ => None,
        }
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {
        if let Some(at) = self.find(key) {
            let new = Slot::Full(key, value);
            let old = std::mem::replace(&mut self.slots[at], new);
            return match old {
                Slot::Full(_, value) => Some(value),
                _ => None,
            };
        }
        // Najviše tri četvrtine, da prazno mesto uvek bude blizu.
        if (self.used + 1) * 4 > self.slots.len() * 3 {
            self.rebuild();
        }
        self.place(key, value);
        self.len += 1;
        None
    }

    /// Ključ sigurno nije u tabeli, pa sme na prvi trag.
    fn place(&mut self, key: u64, value: u64) {
        let mask = self.slots.len() - 1;
        let mut at = home(key, self.bits);
        while let Slot::Full(..) = self.slots[at] {
            at = (at + 1) & mask;
        }
        if let Slot::Empty = self.slots[at] {
            self.used += 1;
        }
        self.slots[at] = Slot::Full(key, value);
    }

    pub fn remove(&mut self, key: u64) -> Option<u64> {
        let at = self.find(key)?;
        self.len -= 1;
        // Prazno mesto bi prekinulo potragu za onima iza njega.
        match std::mem::replace(&mut self.slots[at], Slot::Deleted) {
            Slot::Full(_, value) => Some(value),
            _ => None,
        }
    }

    /// Nova tabela bez tragova; veća samo ako ključeva ima mnogo.
    fn rebuild(&mut self) {
        if self.len * 2 >= self.slots.len() {
            self.bits += 1;
        }
        let fresh = vec![Slot::Empty; 1 << self.bits];
        let old = std::mem::replace(&mut self.slots, fresh);
        self.used = 0;
        for slot in old {
            if let Slot::Full(key, value) = slot {
                self.place(key, value);
            }
        }
    }
}

impl Default for Map {
    fn default() -> Map {
        Map::new()
    }
}
