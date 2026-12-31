//! Counting Bloom filter: na svakom mestu stoji brojač od četiri bita
//! umesto jednog bita, pa brisanje može da poništi dodavanje.

/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.
fn hash(word: &str) -> u64 {
    let start = 0xCBF2_9CE4_8422_2325;
    let mut h: u64 = word.bytes().fold(start, |h, byte| {
        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
    });
    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    h ^ (h >> 32)
}

/// Najveći broj koji staje u četiri bita.
const FULL: u8 = 15;

pub struct Filter {
    /// U svakom bajtu su dva brojača.
    pairs: Vec<u8>,
    k: u64,
}

impl Filter {
    /// `counters` se zaokruži na umnožak od 16, a `k` je najviše 16.
    pub fn new(counters: usize, k: u64) -> Self {
        Self {
            pairs: vec![0; counters.div_ceil(16).max(1) * 8],
            k: k.clamp(1, 16),
        }
    }

    /// Mesta jedne reči. Korak je neparan, pa se nijedno ne ponovi.
    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {
        let (h, all) = (hash(word), self.pairs.len() as u64 * 2);
        let step = (h >> 32) | 1;
        (0..self.k).map(move |i| ((h % all + i * step) % all) as usize)
    }

    fn count(&self, at: usize) -> u8 {
        self.pairs[at / 2] >> (at % 2 * 4) & 15
    }

    pub fn insert(&mut self, word: &str) {
        for at in self.places(word) {
            // Pun brojač ostaje pun: više ne zna koliko ih je bilo.
            if self.count(at) < FULL {
                self.pairs[at / 2] += 1 << (at % 2 * 4);
            }
        }
    }

    /// `false` je sigurno, a `true` znači samo „možda“.
    pub fn contains(&self, word: &str) -> bool {
        self.places(word).all(|at| self.count(at) > 0)
    }

    /// Samo za reč koja je zaista dodata. Vraća `false` ako sigurno nije.
    pub fn remove(&mut self, word: &str) -> bool {
        let found = self.contains(word);
        for at in self.places(word).filter(|_| found) {
            if self.count(at) < FULL {
                self.pairs[at / 2] -= 1 << (at % 2 * 4);
            }
        }
        found
    }
}
