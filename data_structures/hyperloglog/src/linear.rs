//! Linearno brojanje: heš svakoj reči da jedan bit, a broj različitih se
//! procenjuje iz udela bitova koji su ostali nula.

/// Broj od 64 bita iz cele reči: FNV-1a, pa mešanje, da svaki bit rezultata
/// zavisi od svih slova.
fn hash(word: &str) -> u64 {
    let mut h = 0xCBF2_9CE4_8422_2325u64;
    for byte in word.bytes() {
        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);
    }
    h = (h ^ (h >> 33)).wrapping_mul(0xFF51_AFD7_ED55_8CCD);
    h = (h ^ (h >> 33)).wrapping_mul(0xC4CE_B9FE_1A85_EC53);
    h ^ (h >> 33)
}

pub struct Counter {
    words: Vec<u64>,
}

impl Counter {
    /// Broj bitova je stepen dvojke, najmanje 64.
    pub fn new(bits: usize) -> Self {
        assert!(bits.is_power_of_two() && bits >= 64);
        Self {
            words: vec![0; bits / 64],
        }
    }

    pub fn add(&mut self, word: &str) {
        let at = hash(word) as usize & (self.words.len() * 64 - 1);
        // Ista reč pali isti bit, pa ponavljanje ne menja ništa.
        self.words[at / 64] |= 1 << (at % 64);
    }

    pub fn count(&self) -> f64 {
        let zeros: u32 = self.words.iter().map(|w| w.count_zeros()).sum();
        let bits = self.words.len() as f64 * 64.0;
        // Puna bitmapa ne govori ništa; računa se kao da je ostala jedna
        // nula, pa je ovo najveći broj koji uopšte ume da kaže.
        bits * (bits / f64::from(zeros.max(1))).ln()
    }

    /// Unija dva skupa bitova je bitmapa unije reči.
    pub fn merge(&mut self, other: &Counter) {
        assert_eq!(self.words.len(), other.words.len());
        for (mine, theirs) in self.words.iter_mut().zip(&other.words) {
            *mine |= theirs;
        }
    }
}
