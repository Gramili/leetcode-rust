/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).
fn hash(word: &str) -> u64 {
    let mut h = 0xCBF2_9CE4_8422_2325u64;
    for byte in word.bytes() {
        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);
    }
    // Viši bitovi se spuste, da i donji zavise od svih slova.
    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    h ^ (h >> 32)
}

/// Samo bitovi. Nijedna reč nije sačuvana.
pub struct Filter {
    words: Vec<u64>,
    bits: u64,
    /// Koliko bitova obeleži svaka reč, najviše 64.
    k: u64,
}

impl Filter {
    pub fn new(bits: usize, k: u64) -> Filter {
        let words = vec![0; bits.div_ceil(64).max(1)];
        let bits = words.len() as u64 * 64;
        Filter { words, bits, k }
    }

    /// Prvo mesto i korak: ostala mesta su mesto + korak, ukrug.
    fn start(&self, word: &str) -> (u64, u64) {
        let h = hash(word);
        // Korak je neparan, pa se mesta jedne reči ne ponavljaju.
        (h % self.bits, (h >> 32 | 1) % self.bits)
    }

    pub fn insert(&mut self, word: &str) {
        let (mut at, step) = self.start(word);
        for _ in 0..self.k {
            // Bit koji je već 1 ostaje 1, ma čiji bio.
            self.words[(at / 64) as usize] |= 1 << (at % 64);
            at = (at + step) % self.bits;
        }
    }

    /// `false` je sigurno, a `true` znači samo „možda“.
    pub fn contains(&self, word: &str) -> bool {
        let (mut at, step) = self.start(word);
        for _ in 0..self.k {
            if self.words[(at / 64) as usize] >> (at % 64) & 1 == 0 {
                // Da je reč dodata, i ovaj bit bi bio 1.
                return false;
            }
            at = (at + step) % self.bits;
        }
        true
    }
}
