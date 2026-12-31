// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flat": "/// Šta se razlikuje, i šta je za to prešlo preko mreže.\npub struct Found {\n    pub blocks: Vec<usize>,\n    pub bytes: usize,\n    pub rounds: usize,\n}\n\npub struct HashList {\n    hashes: Vec<u64>,\n}\n\nimpl HashList {\n    pub fn new(blocks: &[Vec<u8>]) -> Self {\n        let hashes = blocks.iter().map(|b| hash(b)).collect();\n        Self { hashes }\n    }\n\n    /// Blok i je dobio nov sadržaj.\n    pub fn set(&mut self, i: usize, block: &[u8]) {\n        self.hashes[i] = hash(block);\n    }\n\n    /// Druga strana pošalje ceo svoj spisak, u jednoj poruci.\n    pub fn diff(&self, other: &Self) -> Found {\n        assert_eq!(self.hashes.len(), other.hashes.len());\n        let pairs = self.hashes.iter().zip(&other.hashes);\n        let differs = pairs.enumerate().filter(|(_, (a, b))| a != b);\n        Found {\n            blocks: differs.map(|(i, _)| i).collect(),\n            bytes: 8 * other.hashes.len(),\n            rounds: 1,\n        }\n    }\n}\n\n/// Mešanje po osam bajtova. Samo za učenje: ovakav heš otkriva slučajnu\n/// razliku, ali svako može da napravi drugi blok sa istim hešom.\nfn hash(data: &[u8]) -> u64 {\n    let mut h = data.len() as u64;\n    for part in data.chunks(8) {\n        let mut word = [0; 8];\n        word[..part.len()].copy_from_slice(part);\n        h ^= u64::from_le_bytes(word);\n        h = h.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n        h ^= h >> 32;\n    }\n    h\n}\n",
  "tree": "/// Šta se razlikuje, i šta je za to prešlo preko mreže.\npub struct Found {\n    pub blocks: Vec<usize>,\n    pub bytes: usize,\n    pub rounds: usize,\n}\n\n/// Jedan korak dokaza: susedni heš, i da li stoji levo.\npub struct Step {\n    pub hash: u64,\n    pub left: bool,\n}\n\npub struct MerkleTree {\n    /// `levels[0]` su heševi blokova, a poslednji nivo je koren.\n    levels: Vec<Vec<u64>>,\n}\n\nimpl MerkleTree {\n    pub fn new(blocks: &[Vec<u8>]) -> Self {\n        assert!(!blocks.is_empty());\n        let bottom = blocks.iter().map(|b| hash(LEAF, b)).collect();\n        let mut levels: Vec<Vec<u64>> = vec![bottom];\n        while levels[levels.len() - 1].len() > 1 {\n            let below = &levels[levels.len() - 1];\n            levels.push(below.chunks(2).map(parent).collect());\n        }\n        Self { levels }\n    }\n\n    /// Jedan broj koji zavisi od svakog bajta u svakom bloku.\n    pub fn root(&self) -> u64 {\n        self.levels[self.levels.len() - 1][0]\n    }\n\n    /// Blok i je dobio nov sadržaj: menja se samo put do korena.\n    pub fn set(&mut self, i: usize, block: &[u8]) {\n        self.levels[0][i] = hash(LEAF, block);\n        let mut at = i;\n        for level in 1..self.levels.len() {\n            let below = &self.levels[level - 1];\n            let first = at & !1;\n            let pair = &below[first..below.len().min(first + 2)];\n            let fresh = parent(pair);\n            at /= 2;\n            self.levels[level][at] = fresh;\n        }\n    }\n\n    /// Prvo koreni, pa nivo po nivo, ali samo ispod onih koji se razlikuju.\n    pub fn diff(&self, other: &Self) -> Found {\n        assert_eq!(self.levels[0].len(), other.levels[0].len());\n        let (mut bytes, mut rounds) = (8, 1);\n        let mut open = Vec::new();\n        if self.root() != other.root() {\n            open.push(0);\n        }\n        for level in (0..self.levels.len() - 1).rev() {\n            if open.is_empty() {\n                break;\n            }\n            rounds += 1;\n            let (a, b) = (&self.levels[level], &other.levels[level]);\n            let mut next = Vec::new();\n            for at in open {\n                // Redni broj čvora u jednom smeru, dva heša u drugom.\n                bytes += 4;\n                for kid in 2 * at..a.len().min(2 * at + 2) {\n                    bytes += 8;\n                    if a[kid] != b[kid] {\n                        next.push(kid);\n                    }\n                }\n            }\n            open = next;\n        }\n        Found {\n            blocks: open,\n            bytes,\n            rounds,\n        }\n    }\n\n    /// Susedi na putu od bloka i do korena.\n    pub fn proof(&self, i: usize) -> Vec<Step> {\n        let (mut at, mut steps) = (i, Vec::new());\n        for level in &self.levels {\n            // Poslednji čvor neparnog nivoa nema suseda i penje se sam.\n            if let Some(&hash) = level.get(at ^ 1) {\n                let left = at % 2 == 1;\n                steps.push(Step { hash, left });\n            }\n            at /= 2;\n        }\n        steps\n    }\n}\n\n/// Da li je `block` u stablu čiji je koren `root`. Samo stablo ne treba.\npub fn verify(root: u64, block: &[u8], proof: &[Step]) -> bool {\n    let mut h = hash(LEAF, block);\n    for step in proof {\n        h = match step.left {\n            true => parent(&[step.hash, h]),\n            false => parent(&[h, step.hash]),\n        };\n    }\n    h == root\n}\n\n/// Heš para. Čvor bez suseda se penje neizmenjen.\nfn parent(pair: &[u64]) -> u64 {\n    match pair {\n        [a, b] => {\n            let mut both = [0; 16];\n            both[..8].copy_from_slice(&a.to_le_bytes());\n            both[8..].copy_from_slice(&b.to_le_bytes());\n            hash(NODE, &both)\n        }\n        _ => pair[0],\n    }\n}\n\n/// Različit početak: blok od 16 bajtova ne sme da liči na par heševa.\nconst LEAF: u64 = 0;\nconst NODE: u64 = 1 << 63;\n\n/// Mešanje po osam bajtova. Samo za učenje: ovakav heš otkriva slučajnu\n/// razliku, ali svako može da napravi drugi blok sa istim hešom.\nfn hash(kind: u64, data: &[u8]) -> u64 {\n    let mut h = kind ^ data.len() as u64;\n    for part in data.chunks(8) {\n        let mut word = [0; 8];\n        word[..part.len()].copy_from_slice(part);\n        h ^= u64::from_le_bytes(word);\n        h = h.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n        h ^= h >> 32;\n    }\n    h\n}\n",
  "whole": "/// Šta se razlikuje, i šta je za to prešlo preko mreže.\npub struct Found {\n    pub blocks: Vec<usize>,\n    pub bytes: usize,\n    pub rounds: usize,\n}\n\n/// Obe kopije imaju isti broj blokova.\npub fn diff(mine: &[Vec<u8>], theirs: &[Vec<u8>]) -> Found {\n    assert_eq!(mine.len(), theirs.len());\n    let mut found = Found {\n        blocks: Vec::new(),\n        bytes: 0,\n        rounds: 1,\n    };\n    for (i, (a, b)) in mine.iter().zip(theirs).enumerate() {\n        // Ceo blok putuje, i kad je isti kao ovdašnji.\n        found.bytes += b.len();\n        if a != b {\n            found.blocks.push(i);\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "jedan": [
   {
    "n": 100,
    "whole": 507.47,
    "flat": 116.38,
    "tree": 287.91
   },
   {
    "n": 1000,
    "whole": 6217.24,
    "flat": 839.23,
    "tree": 403.91
   },
   {
    "n": 10000,
    "whole": 78575.34,
    "flat": 8282.15,
    "tree": 592.92
   },
   {
    "n": 100000,
    "whole": 1348928.25,
    "flat": 87174.62,
    "tree": 697.38
   },
   {
    "n": 1000000,
    "whole": 13637514,
    "flat": 1243246.88,
    "tree": 643.25
   }
  ],
  "stoti": [
   {
    "n": 100,
    "whole": 455.92,
    "flat": 98.94,
    "tree": 245.77
   },
   {
    "n": 1000,
    "whole": 5464.85,
    "flat": 924.06,
    "tree": 1248.96
   },
   {
    "n": 10000,
    "whole": 79942.09,
    "flat": 8540.02,
    "tree": 8213.2
   },
   {
    "n": 100000,
    "whole": 1439734.5,
    "flat": 93498.2,
    "tree": 63880.56
   },
   {
    "n": 1000000,
    "whole": 14411803,
    "flat": 1232919.62,
    "tree": 1177451.38
   }
  ],
  "svi": [
   {
    "n": 100,
    "whole": 701.61,
    "flat": 342.65,
    "tree": 1543.13
   },
   {
    "n": 1000,
    "whole": 10221.51,
    "flat": 1914.29,
    "tree": 9002.9
   },
   {
    "n": 10000,
    "whole": 125825.33,
    "flat": 16612.87,
    "tree": 110479.62
   },
   {
    "n": 100000,
    "whole": 1746024.5,
    "flat": 176352.75,
    "tree": 1211357.38
   },
   {
    "n": 1000000,
    "whole": 17356501,
    "flat": 2501596.25,
    "tree": 12809662
   }
  ],
  "izmena": [
   {
    "n": 100,
    "flat": 33.65,
    "tree": 63.24
   },
   {
    "n": 1000,
    "flat": 34.02,
    "tree": 79.27
   },
   {
    "n": 10000,
    "flat": 34.33,
    "tree": 103.86
   },
   {
    "n": 100000,
    "flat": 34.56,
    "tree": 130.78
   },
   {
    "n": 1000000,
    "flat": 34.43,
    "tree": 156.89
   }
  ],
  "pravljenje": [
   {
    "n": 100,
    "flat": 44.61,
    "tree": 51.85
   },
   {
    "n": 1000,
    "flat": 43.92,
    "tree": 48.03
   },
   {
    "n": 10000,
    "flat": 43.88,
    "tree": 47.24
   },
   {
    "n": 100000,
    "flat": 45.1,
    "tree": 48.68
   },
   {
    "n": 1000000,
    "flat": 45.83,
    "tree": 49.25
   }
  ],
  "promet_jedan": [
   {
    "n": 100,
    "whole": 6400,
    "flat": 800,
    "tree": 124,
    "poruka": 8
   },
   {
    "n": 1000,
    "whole": 64000,
    "flat": 8000,
    "tree": 208,
    "poruka": 11
   },
   {
    "n": 10000,
    "whole": 640000,
    "flat": 80000,
    "tree": 288,
    "poruka": 15
   },
   {
    "n": 100000,
    "whole": 6400000,
    "flat": 800000,
    "tree": 348,
    "poruka": 18
   },
   {
    "n": 1000000,
    "whole": 64000000,
    "flat": 8000000,
    "tree": 408,
    "poruka": 21
   }
  ],
  "promet_stoti": [
   {
    "n": 100,
    "whole": 6400,
    "flat": 800,
    "tree": 124,
    "poruka": 8
   },
   {
    "n": 1000,
    "whole": 64000,
    "flat": 8000,
    "tree": 1492,
    "poruka": 11
   },
   {
    "n": 10000,
    "whole": 640000,
    "flat": 80000,
    "tree": 15160,
    "poruka": 15
   },
   {
    "n": 100000,
    "whole": 6400000,
    "flat": 800000,
    "tree": 151308,
    "poruka": 18
   },
   {
    "n": 1000000,
    "whole": 64000000,
    "flat": 8000000,
    "tree": 1512548,
    "poruka": 21
   }
  ],
  "promet_svi": [
   {
    "n": 100,
    "whole": 6400,
    "flat": 800,
    "tree": 2024,
    "poruka": 8
   },
   {
    "n": 1000,
    "whole": 64000,
    "flat": 8000,
    "tree": 20012,
    "poruka": 11
   },
   {
    "n": 10000,
    "whole": 640000,
    "flat": 80000,
    "tree": 200060,
    "poruka": 15
   },
   {
    "n": 100000,
    "whole": 6400000,
    "flat": 800000,
    "tree": 2000072,
    "poruka": 18
   },
   {
    "n": 1000000,
    "whole": 64000000,
    "flat": 8000000,
    "tree": 20000084,
    "poruka": 21
   }
  ]
 },
 "concepts": []
};
