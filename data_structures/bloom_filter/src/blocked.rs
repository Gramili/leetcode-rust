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

/// Svaka reč koristi samo jedan blok od 32 bita.
pub struct Filter {
    blocks: Vec<u32>,
    /// Koliko bitova obeleži svaka reč, najviše 6.
    k: u32,
}

impl Filter {
    pub fn new(bits: usize, k: u32) -> Filter {
        Filter {
            blocks: vec![0; bits.div_ceil(32).max(1)],
            k: k.min(6),
        }
    }

    /// Koji blok, i koji bitovi u njemu, odjednom kao maska.
    fn spot(&self, word: &str) -> (usize, u32) {
        let h = hash(word);
        let block = (h >> 32) % self.blocks.len() as u64;
        // Po pet bitova heša je jedno mesto od 0 do 31.
        let mask = (0..self.k).fold(0, |m, i| m | 1 << (h >> (5 * i) & 31));
        (block as usize, mask)
    }

    pub fn insert(&mut self, word: &str) {
        let (block, mask) = self.spot(word);
        self.blocks[block] |= mask;
    }

    /// `false` je sigurno, a `true` znači samo „možda“.
    pub fn contains(&self, word: &str) -> bool {
        let (block, mask) = self.spot(word);
        // Jedno čitanje memorije i jedno poređenje, za sve bitove.
        self.blocks[block] & mask == mask
    }
}
