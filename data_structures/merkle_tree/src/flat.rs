//! Spisak heševa: za svaki blok jedan broj od 8 bajtova.
//! Izmena O(blok), poređenje O(n), promet 8 · n bajtova.

/// Šta se razlikuje, i šta je za to prešlo preko mreže.
pub struct Found {
    pub blocks: Vec<usize>,
    pub bytes: usize,
    pub rounds: usize,
}

pub struct HashList {
    hashes: Vec<u64>,
}

impl HashList {
    pub fn new(blocks: &[Vec<u8>]) -> Self {
        let hashes = blocks.iter().map(|b| hash(b)).collect();
        Self { hashes }
    }

    /// Blok i je dobio nov sadržaj.
    pub fn set(&mut self, i: usize, block: &[u8]) {
        self.hashes[i] = hash(block);
    }

    /// Druga strana pošalje ceo svoj spisak, u jednoj poruci.
    pub fn diff(&self, other: &Self) -> Found {
        assert_eq!(self.hashes.len(), other.hashes.len());
        let pairs = self.hashes.iter().zip(&other.hashes);
        let differs = pairs.enumerate().filter(|(_, (a, b))| a != b);
        Found {
            blocks: differs.map(|(i, _)| i).collect(),
            bytes: 8 * other.hashes.len(),
            rounds: 1,
        }
    }
}

/// Mešanje po osam bajtova. Samo za učenje: ovakav heš otkriva slučajnu
/// razliku, ali svako može da napravi drugi blok sa istim hešom.
fn hash(data: &[u8]) -> u64 {
    let mut h = data.len() as u64;
    for part in data.chunks(8) {
        let mut word = [0; 8];
        word[..part.len()].copy_from_slice(part);
        h ^= u64::from_le_bytes(word);
        h = h.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        h ^= h >> 32;
    }
    h
}
