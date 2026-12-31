//! Linearno probanje: parovi stoje u samoj tabeli, a traženje ide mesto po
//! mesto i svaki put poredi ceo ključ.

/// Množenje izmeša bitove, a gornja polovina se doda donjoj.
fn mix(key: u64) -> u64 {
    let h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);
    h ^ (h >> 32)
}

/// `None` je prazno mesto.
pub struct Map {
    slots: Vec<Option<(u64, u64)>>,
    len: usize,
}

impl Map {
    /// Mesta je stepen dvojke, a puno sme da bude sedam osmina.
    pub fn with_capacity(keys: usize) -> Self {
        let slots = (keys * 8).div_ceil(7).next_power_of_two().max(8);
        Self {
            slots: vec![None; slots],
            len: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    /// Mesto ključa, ili prvo prazno, ako ključa nema.
    fn find(&self, key: u64) -> usize {
        let mask = self.slots.len() - 1;
        let mut at = mix(key) as usize & mask;
        while let Some((other, _)) = self.slots[at] {
            if other == key {
                break;
            }
            // Tuđ ključ ne kaže ništa o našem, pa se ide dalje.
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
        if (self.len + 1) * 8 > self.slots.len() * 7 {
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
        // Rupa bi prekinula potragu, pa je popuni neko iza nje.
        while let Some((next, _)) = self.slots[at] {
            let from = mix(next) as usize & mask;
            let (far, gap) = (at.wrapping_sub(from), at.wrapping_sub(hole));
            // Sme samo onaj kome rupa nije ispred početnog mesta.
            if far & mask >= gap & mask {
                self.slots[hole] = self.slots[at].take();
                hole = at;
            }
            at = (at + 1) & mask;
        }
        Some(value)
    }

    fn grow(&mut self) {
        let bigger = vec![None; self.slots.len() * 2];
        let old = std::mem::replace(&mut self.slots, bigger);
        for (key, value) in old.into_iter().flatten() {
            let at = self.find(key);
            self.slots[at] = Some((key, value));
        }
    }
}
