/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.
fn home(key: u64, bits: u32) -> usize {
    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize
}

/// Svi parovi su u samoj tabeli, a `None` je prazno mesto.
pub struct Map {
    slots: Vec<Option<(u64, u64)>>,
    bits: u32,
    len: usize,
}

impl Map {
    pub fn new() -> Map {
        Map {
            slots: vec![None; 8],
            bits: 3,
            len: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    /// Mesto na kome je ključ, ili prvo prazno na koje sme da dođe.
    fn find(&self, key: u64) -> usize {
        let mask = self.slots.len() - 1;
        let mut at = home(key, self.bits);
        while let Some((k, _)) = self.slots[at] {
            if k == key {
                break;
            }
            // Posle poslednjeg mesta dolazi nulto.
            at = (at + 1) & mask;
        }
        at
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        Some(self.slots[self.find(key)]?.1)
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {
        let mut at = self.find(key);
        if let Some(pair) = &mut self.slots[at] {
            return Some(std::mem::replace(&mut pair.1, value));
        }
        // Najviše tri četvrtine, da prazno mesto uvek bude blizu.
        if (self.len + 1) * 4 > self.slots.len() * 3 {
            self.grow();
            at = self.find(key);
        }
        self.slots[at] = Some((key, value));
        self.len += 1;
        None
    }

    pub fn remove(&mut self, key: u64) -> Option<u64> {
        let mask = self.slots.len() - 1;
        let mut hole = self.find(key);
        let (_, value) = self.slots[hole].take()?;
        self.len -= 1;
        let mut at = (hole + 1) & mask;
        // Ko je zbog obrisanog stajao dalje, vraća se bliže početku.
        while let Some((k, _)) = self.slots[at] {
            let start = home(k, self.bits);
            // Rastojanja se mere unazad od `at`, ukrug.
            let back = at.wrapping_sub(hole) & mask;
            if at.wrapping_sub(start) & mask >= back {
                self.slots[hole] = self.slots[at].take();
                hole = at;
            }
            at = (at + 1) & mask;
        }
        Some(value)
    }

    /// Dvaput veća tabela. Svaki ključ se ponovo raspoređuje.
    fn grow(&mut self) {
        self.bits += 1;
        let bigger = vec![None; 1 << self.bits];
        let old = std::mem::replace(&mut self.slots, bigger);
        for (key, value) in old.into_iter().flatten() {
            let at = self.find(key);
            self.slots[at] = Some((key, value));
        }
    }
}

impl Default for Map {
    fn default() -> Map {
        Map::new()
    }
}
