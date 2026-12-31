//! Cuckoo filter: od svake reči ostaje kratak otisak u jednoj od dve kante,
//! a druga kanta se računa iz prve i samog otiska.

/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.
fn hash(word: &str) -> u64 {
    let start = 0xCBF2_9CE4_8422_2325;
    let mut h: u64 = word.bytes().fold(start, |h, byte| {
        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
    });
    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    h ^ (h >> 32)
}

/// Posle toliko seljenja se smatra da mesta nema.
const MOST_MOVES: usize = 500;

/// `SLOTS` je broj mesta u jednoj kanti; uobičajeno je 4.
pub struct Filter<const SLOTS: usize> {
    /// Nula je prazno mesto, pa nijedan otisak nije nula.
    buckets: Vec<[u16; SLOTS]>,
    /// Koliko bitova heša čini otisak, od 1 do 16.
    bits: u32,
}

impl<const SLOTS: usize> Filter<SLOTS> {
    /// Broj kanti mora da bude stepen dvojke, pa mesta može biti i više.
    pub fn new(places: usize, bits: u32) -> Self {
        let buckets = places.div_ceil(SLOTS).next_power_of_two();
        Self {
            buckets: vec![[0; SLOTS]; buckets],
            bits: bits.clamp(1, 16),
        }
    }

    /// Otisak su najviši bitovi heša, a kanta zavisi od najnižih.
    fn mark_and_bucket(&self, word: &str) -> (u16, usize) {
        let h = hash(word);
        let mark = (h >> (64 - self.bits)) as u16;
        (mark.max(1), h as usize & (self.buckets.len() - 1))
    }

    /// Druga moguća kanta. Pozvana za nju, vraća onu prvu.
    fn other(&self, bucket: usize, mark: u16) -> usize {
        let jump = u64::from(mark).wrapping_mul(0x9E37_79B9_7F4A_7C15);
        bucket ^ ((jump >> 32) as usize & (self.buckets.len() - 1))
    }

    /// `false` je sigurno, a `true` znači samo „možda“.
    pub fn contains(&self, word: &str) -> bool {
        let (mark, first) = self.mark_and_bucket(word);
        let second = self.other(first, mark);
        let holds = |bucket: usize| self.buckets[bucket].contains(&mark);
        holds(first) || holds(second)
    }

    /// Vraća `false` kad nema mesta; filter tada ostaje kakav je bio.
    pub fn insert(&mut self, word: &str) -> bool {
        let (mut mark, first) = self.mark_and_bucket(word);
        let second = self.other(first, mark);
        if self.put(first, mark) || self.put(second, mark) {
            return true;
        }
        let mut bucket = second;
        for step in 0..MOST_MOVES {
            // Zauzmi tuđe mesto, a istisnuti ide u svoju drugu kantu.
            let slot = step % SLOTS;
            std::mem::swap(&mut self.buckets[bucket][slot], &mut mark);
            bucket = self.other(bucket, mark);
            if self.put(bucket, mark) {
                return true;
            }
        }
        // Isti put unazad: svaki otisak se vraća odakle je izbačen.
        for step in (0..MOST_MOVES).rev() {
            bucket = self.other(bucket, mark);
            let slot = step % SLOTS;
            std::mem::swap(&mut self.buckets[bucket][slot], &mut mark);
        }
        false
    }

    /// Upiše otisak na prazno mesto kante, ako ga ima.
    fn put(&mut self, bucket: usize, mark: u16) -> bool {
        let slots = &mut self.buckets[bucket];
        let Some(free) = slots.iter_mut().find(|slot| **slot == 0) else {
            return false;
        };
        *free = mark;
        true
    }

    /// Samo za reč koja je zaista dodata. Vraća `false` ako sigurno nije.
    pub fn remove(&mut self, word: &str) -> bool {
        let (mark, first) = self.mark_and_bucket(word);
        for bucket in [first, self.other(first, mark)] {
            let mut slots = self.buckets[bucket].iter_mut();
            if let Some(slot) = slots.find(|slot| **slot == mark) {
                // Briše se jedan primerak, a isti takvi ostaju.
                *slot = 0;
                return true;
            }
        }
        false
    }

    /// Broj mesta, i praznih.
    pub fn places(&self) -> usize {
        self.buckets.len() * SLOTS
    }
}
