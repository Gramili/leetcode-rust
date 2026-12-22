/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.
fn home(key: u64, bits: u32) -> usize {
    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize
}

/// Svako mesto u tabeli ima svoj spisak parova.
pub struct Map {
    buckets: Vec<Vec<(u64, u64)>>,
    bits: u32,
    len: usize,
}

impl Map {
    pub fn new() -> Map {
        Map {
            buckets: vec![Vec::new(); 8],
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

    pub fn get(&self, key: u64) -> Option<u64> {
        let bucket = &self.buckets[home(key, self.bits)];
        // Traži se samo u jednom spisku, a ne u celoj tabeli.
        let pair = bucket.iter().find(|pair| pair.0 == key)?;
        Some(pair.1)
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {
        let bucket = &mut self.buckets[home(key, self.bits)];
        if let Some(pair) = bucket.iter_mut().find(|p| p.0 == key) {
            return Some(std::mem::replace(&mut pair.1, value));
        }
        bucket.push((key, value));
        self.len += 1;
        // U proseku najviše jedan par po mestu.
        if self.len > self.buckets.len() {
            self.grow();
        }
        None
    }

    pub fn remove(&mut self, key: u64) -> Option<u64> {
        let bucket = &mut self.buckets[home(key, self.bits)];
        let at = bucket.iter().position(|pair| pair.0 == key)?;
        self.len -= 1;
        // Red u spisku nije važan, pa rupu popuni poslednji par.
        Some(bucket.swap_remove(at).1)
    }

    /// Dvaput veća tabela. Svaki ključ se ponovo raspoređuje.
    fn grow(&mut self) {
        self.bits += 1;
        let bigger = vec![Vec::new(); 1 << self.bits];
        let old = std::mem::replace(&mut self.buckets, bigger);
        for (key, value) in old.into_iter().flatten() {
            self.buckets[home(key, self.bits)].push((key, value));
        }
    }
}

impl Default for Map {
    fn default() -> Map {
        Map::new()
    }
}
