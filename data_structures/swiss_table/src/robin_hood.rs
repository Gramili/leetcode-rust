//! Robin Hood: ko je dalje od svog početnog mesta, istisne onog ko je
//! bliže. Traženje zato staje čim naiđe na nekog bližeg.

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

    /// Koliko je mesto `at` udaljeno od početnog mesta ključa.
    fn distance(&self, key: u64, at: usize) -> usize {
        at.wrapping_sub(mix(key) as usize) & (self.slots.len() - 1)
    }

    fn find(&self, key: u64) -> Option<usize> {
        let mask = self.slots.len() - 1;
        let mut at = mix(key) as usize & mask;
        let mut far = 0;
        while let Some((other, _)) = self.slots[at] {
            if other == key {
                return Some(at);
            }
            // Naš ključ bi ovog istisnuo, dakle nije ubačen.
            if self.distance(other, at) < far {
                return None;
            }
            at = (at + 1) & mask;
            far += 1;
        }
        None
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        Some(self.slots[self.find(key)?]?.1)
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {
        if let Some(at) = self.find(key) {
            let old = self.slots[at].replace((key, value));
            return old.map(|pair| pair.1);
        }
        if (self.len + 1) * 8 > self.slots.len() * 7 {
            let bigger = vec![None; self.slots.len() * 2];
            let old = std::mem::replace(&mut self.slots, bigger);
            old.into_iter().flatten().for_each(|pair| self.place(pair));
        }
        self.place((key, value));
        self.len += 1;
        None
    }

    /// Ključ sigurno nije u tabeli, a praznog mesta ima.
    fn place(&mut self, mut pair: (u64, u64)) {
        let mask = self.slots.len() - 1;
        let mut at = mix(pair.0) as usize & mask;
        let mut far = 0;
        while let Some(other) = self.slots[at] {
            let near = self.distance(other.0, at);
            if near < far {
                // Bliži ustupa mesto, i sada on traži novo.
                self.slots[at] = Some(pair);
                (pair, far) = (other, near);
            }
            at = (at + 1) & mask;
            far += 1;
        }
        self.slots[at] = Some(pair);
    }

    pub fn remove(&mut self, key: u64) -> Option<u64> {
        let mask = self.slots.len() - 1;
        let mut hole = self.find(key)?;
        let (_, value) = self.slots[hole].take()?;
        self.len -= 1;
        loop {
            let at = (hole + 1) & mask;
            match self.slots[at] {
                // Svi iza rupe se pomere za jedno mesto unazad.
                Some((next, _)) if self.distance(next, at) > 0 => {
                    self.slots[hole] = self.slots[at].take();
                    hole = at;
                }
                // Prazno, ili neko na svom mestu: niz je gotov.
                _ => return Some(value),
            }
        }
    }
}
