//! Swiss table: uz svako mesto stoji bajt sa sedam bitova heša, a osam
//! takvih bajtova se poredi odjednom, kao jedan `u64`.

/// Bajt praznog i bajt obrisanog mesta; puno mesto ima najviši bit 0.
const EMPTY: u8 = 0b1111_1111;
const DELETED: u8 = 0b1000_0000;
/// Najniži i najviši bit svakog od osam bajtova.
const LOW: u64 = 0x0101_0101_0101_0101;
const HIGH: u64 = 0x8080_8080_8080_8080;

/// Množenje izmeša bitove, a gornja polovina se doda donjoj.
fn mix(key: u64) -> u64 {
    let h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);
    h ^ (h >> 32)
}

/// Najviših sedam bitova heša. Grupa se bira po najnižim.
fn tag_of(hash: u64) -> u8 {
    (hash >> 57) as u8
}

/// Obeleži bajtove jednake sa `tag`. Pravi pogodak ne promaši nikad, a
/// ponekad obeleži i bajt iznad njega; to ispravi poređenje ključa.
pub fn matching(word: u64, tag: u8) -> u64 {
    // Jednak bajt postaje nula.
    let diff = word ^ (LOW * u64::from(tag));
    diff.wrapping_sub(LOW) & !diff & HIGH
}

/// Samo prazno mesto ima oba najviša bita 1.
fn empties(word: u64) -> u64 {
    word & (word << 1) & HIGH
}

pub struct Map {
    /// Osam bajtova jedne grupe u jednom broju.
    tags: Vec<u64>,
    /// Osam parova po grupi. Da li par važi, kaže njegov bajt.
    pairs: Vec<(u64, u64)>,
    len: usize,
    /// Koliko praznih mesta još sme da se potroši.
    fresh: usize,
}

impl Map {
    /// Mesta je stepen dvojke, a puno sme da bude sedam osmina.
    pub fn with_capacity(keys: usize) -> Self {
        let slots = (keys * 8).div_ceil(7).next_power_of_two().max(8);
        Self {
            tags: vec![u64::MAX; slots / 8],
            pairs: vec![(0, 0); slots],
            len: 0,
            fresh: slots / 8 * 7,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    /// Broj svih mesta, i praznih.
    pub fn slots(&self) -> usize {
        self.pairs.len()
    }

    /// Bajt mesta `at`.
    pub fn tag(&self, at: usize) -> u8 {
        (self.tags[at / 8] >> (at % 8 * 8)) as u8
    }

    fn set_tag(&mut self, at: usize, tag: u8) {
        let shift = at % 8 * 8;
        let word = &mut self.tags[at / 8];
        *word = *word & !(0xFF << shift) | u64::from(tag) << shift;
    }

    fn find(&self, key: u64) -> Option<usize> {
        let (hash, mask) = (mix(key), self.tags.len() - 1);
        let mut group = hash as usize & mask;
        let mut step = 0;
        loop {
            let word = self.tags[group];
            let mut hits = matching(word, tag_of(hash));
            while hits != 0 {
                let at = group * 8 + hits.trailing_zeros() as usize / 8;
                // Tek sada se čita par.
                if self.pairs[at].0 == key {
                    return Some(at);
                }
                // Ugasi najnižu jedinicu i probaj sledeći bajt.
                hits &= hits - 1;
            }
            // Da je ključ ubačen, zauzeo bi ovo prazno mesto.
            if empties(word) != 0 {
                return None;
            }
            // Koraci 1, 2, 3... obiđu sve grupe, jer ih je 2 na k.
            step += 1;
            group = (group + step) & mask;
        }
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        Some(self.pairs[self.find(key)?].1)
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {
        if let Some(at) = self.find(key) {
            return Some(std::mem::replace(&mut self.pairs[at].1, value));
        }
        let hash = mix(key);
        let mut at = self.free_slot(hash);
        if self.fresh == 0 && self.tag(at) == EMPTY {
            self.rebuild();
            at = self.free_slot(hash);
        }
        self.put(at, key, value);
        None
    }

    /// Mesto `at` je slobodno, a ključa sigurno nema u tabeli.
    fn put(&mut self, at: usize, key: u64, value: u64) {
        // Obrisano mesto je već jednom potrošeno.
        self.fresh -= usize::from(self.tag(at) == EMPTY);
        self.set_tag(at, tag_of(mix(key)));
        self.pairs[at] = (key, value);
        self.len += 1;
    }

    /// Prvo mesto na putu ključa koje je prazno ili obrisano.
    fn free_slot(&self, hash: u64) -> usize {
        let mask = self.tags.len() - 1;
        let mut group = hash as usize & mask;
        let mut step = 0;
        loop {
            // I prazno i obrisano imaju najviši bit 1.
            let free = self.tags[group] & HIGH;
            if free != 0 {
                return group * 8 + free.trailing_zeros() as usize / 8;
            }
            step += 1;
            group = (group + step) & mask;
        }
    }

    pub fn remove(&mut self, key: u64) -> Option<u64> {
        let at = self.find(key)?;
        // Ako u grupi ima praznog, niko preko nje nije prešao.
        if empties(self.tags[at / 8]) != 0 {
            self.set_tag(at, EMPTY);
            self.fresh += 1;
        } else {
            self.set_tag(at, DELETED);
        }
        self.len -= 1;
        Some(self.pairs[at].1)
    }

    /// Nova tabela bez obrisanih; veća samo ako ključeva ima mnogo.
    fn rebuild(&mut self) {
        let slots = self.pairs.len();
        let room = if self.len * 2 >= slots {
            slots
        } else {
            slots / 2
        };
        let old = std::mem::replace(self, Self::with_capacity(room));
        for at in (0..slots).filter(|&at| old.tag(at) < DELETED) {
            let (key, value) = old.pairs[at];
            self.put(self.free_slot(mix(key)), key, value);
        }
    }
}
