//! HyperLogLog: m registara, a u svakom najduži viđeni niz nula. Dodavanje
//! O(dužina reči), procena O(m), memorija m bajtova za bilo koji broj reči.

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
    registers: Vec<u8>,
    /// Toliko prvih bitova heša bira registar.
    index_bits: u32,
}

impl Counter {
    /// 2^index_bits registara: 4 daje 16, a 14 daje 16.384.
    pub fn new(index_bits: u32) -> Self {
        assert!((4..=16).contains(&index_bits));
        Self {
            registers: vec![0; 1 << index_bits],
            index_bits,
        }
    }

    pub fn add(&mut self, word: &str) {
        let h = hash(word);
        let at = (h >> (64 - self.index_bits)) as usize;
        // Ostatak heša ide na početak, i broji se mesto prve jedinice.
        let rest = h << self.index_bits;
        let rank = rest.leading_zeros().min(64 - self.index_bits) + 1;
        self.registers[at] = self.registers[at].max(rank as u8);
    }

    /// Koliko registara ima koju vrednost: ima ih mnogo, a vrednosti malo.
    fn histogram(&self) -> [u32; 64] {
        let mut counts = [0; 64];
        for &register in &self.registers {
            counts[usize::from(register)] += 1;
        }
        counts
    }

    /// Procena bez ispravke, iz harmonijske sredine.
    pub fn raw(&self) -> f64 {
        let m = self.registers.len() as f64;
        let alpha = match self.registers.len() {
            16 => 0.673,
            32 => 0.697,
            64 => 0.709,
            _ => 0.7213 / (1.0 + 1.079 / m),
        };
        // Registar r govori „2^r“, a sabiraju se recipročne vrednosti.
        let mut sum = 0.0;
        for (r, n) in (0..).zip(self.histogram()) {
            sum += f64::from(n) * 0.5f64.powi(r);
        }
        alpha * m * m / sum
    }

    pub fn count(&self) -> f64 {
        let (raw, m) = (self.raw(), self.registers.len() as f64);
        let empty = self.histogram()[0];
        // Dok ima praznih registara, njihov udeo govori više od nizova.
        if raw <= 2.5 * m && empty > 0 {
            return m * (m / f64::from(empty)).ln();
        }
        raw
    }

    /// Isto kao da je sve reči video jedan brojač.
    pub fn merge(&mut self, other: &Counter) {
        assert_eq!(self.index_bits, other.index_bits);
        let pairs = self.registers.iter_mut().zip(&other.registers);
        for (mine, theirs) in pairs {
            *mine = (*mine).max(*theirs);
        }
    }
}
