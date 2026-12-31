//! Merkle tree: heš para heševa, pa heš para takvih, do jednog korena.
//! Izmena O(blok + log n), promet O(razlika · log n), poruka log n.

/// Šta se razlikuje, i šta je za to prešlo preko mreže.
pub struct Found {
    pub blocks: Vec<usize>,
    pub bytes: usize,
    pub rounds: usize,
}

/// Jedan korak dokaza: susedni heš, i da li stoji levo.
pub struct Step {
    pub hash: u64,
    pub left: bool,
}

pub struct MerkleTree {
    /// `levels[0]` su heševi blokova, a poslednji nivo je koren.
    levels: Vec<Vec<u64>>,
}

impl MerkleTree {
    pub fn new(blocks: &[Vec<u8>]) -> Self {
        assert!(!blocks.is_empty());
        let bottom = blocks.iter().map(|b| hash(LEAF, b)).collect();
        let mut levels: Vec<Vec<u64>> = vec![bottom];
        while levels[levels.len() - 1].len() > 1 {
            let below = &levels[levels.len() - 1];
            levels.push(below.chunks(2).map(parent).collect());
        }
        Self { levels }
    }

    /// Jedan broj koji zavisi od svakog bajta u svakom bloku.
    pub fn root(&self) -> u64 {
        self.levels[self.levels.len() - 1][0]
    }

    /// Blok i je dobio nov sadržaj: menja se samo put do korena.
    pub fn set(&mut self, i: usize, block: &[u8]) {
        self.levels[0][i] = hash(LEAF, block);
        let mut at = i;
        for level in 1..self.levels.len() {
            let below = &self.levels[level - 1];
            let first = at & !1;
            let pair = &below[first..below.len().min(first + 2)];
            let fresh = parent(pair);
            at /= 2;
            self.levels[level][at] = fresh;
        }
    }

    /// Prvo koreni, pa nivo po nivo, ali samo ispod onih koji se razlikuju.
    pub fn diff(&self, other: &Self) -> Found {
        assert_eq!(self.levels[0].len(), other.levels[0].len());
        let (mut bytes, mut rounds) = (8, 1);
        let mut open = Vec::new();
        if self.root() != other.root() {
            open.push(0);
        }
        for level in (0..self.levels.len() - 1).rev() {
            if open.is_empty() {
                break;
            }
            rounds += 1;
            let (a, b) = (&self.levels[level], &other.levels[level]);
            let mut next = Vec::new();
            for at in open {
                // Redni broj čvora u jednom smeru, dva heša u drugom.
                bytes += 4;
                for kid in 2 * at..a.len().min(2 * at + 2) {
                    bytes += 8;
                    if a[kid] != b[kid] {
                        next.push(kid);
                    }
                }
            }
            open = next;
        }
        Found {
            blocks: open,
            bytes,
            rounds,
        }
    }

    /// Susedi na putu od bloka i do korena.
    pub fn proof(&self, i: usize) -> Vec<Step> {
        let (mut at, mut steps) = (i, Vec::new());
        for level in &self.levels {
            // Poslednji čvor neparnog nivoa nema suseda i penje se sam.
            if let Some(&hash) = level.get(at ^ 1) {
                let left = at % 2 == 1;
                steps.push(Step { hash, left });
            }
            at /= 2;
        }
        steps
    }
}

/// Da li je `block` u stablu čiji je koren `root`. Samo stablo ne treba.
pub fn verify(root: u64, block: &[u8], proof: &[Step]) -> bool {
    let mut h = hash(LEAF, block);
    for step in proof {
        h = match step.left {
            true => parent(&[step.hash, h]),
            false => parent(&[h, step.hash]),
        };
    }
    h == root
}

/// Heš para. Čvor bez suseda se penje neizmenjen.
fn parent(pair: &[u64]) -> u64 {
    match pair {
        [a, b] => {
            let mut both = [0; 16];
            both[..8].copy_from_slice(&a.to_le_bytes());
            both[8..].copy_from_slice(&b.to_le_bytes());
            hash(NODE, &both)
        }
        _ => pair[0],
    }
}

/// Različit početak: blok od 16 bajtova ne sme da liči na par heševa.
const LEAF: u64 = 0;
const NODE: u64 = 1 << 63;

/// Mešanje po osam bajtova. Samo za učenje: ovakav heš otkriva slučajnu
/// razliku, ali svako može da napravi drugi blok sa istim hešom.
fn hash(kind: u64, data: &[u8]) -> u64 {
    let mut h = kind ^ data.len() as u64;
    for part in data.chunks(8) {
        let mut word = [0; 8];
        word[..part.len()].copy_from_slice(part);
        h ^= u64::from_le_bytes(word);
        h = h.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        h ^= h >> 32;
    }
    h
}
