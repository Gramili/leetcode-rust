// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocked": "/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    // Viši bitovi se spuste, da i donji zavise od svih slova.\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Svaka reč koristi samo jedan blok od 32 bita.\npub struct Filter {\n    blocks: Vec<u32>,\n    /// Koliko bitova obeleži svaka reč, najviše 6.\n    k: u32,\n}\n\nimpl Filter {\n    pub fn new(bits: usize, k: u32) -> Filter {\n        Filter {\n            blocks: vec![0; bits.div_ceil(32).max(1)],\n            k: k.min(6),\n        }\n    }\n\n    /// Koji blok, i koji bitovi u njemu, odjednom kao maska.\n    fn spot(&self, word: &str) -> (usize, u32) {\n        let h = hash(word);\n        let block = (h >> 32) % self.blocks.len() as u64;\n        // Po pet bitova heša je jedno mesto od 0 do 31.\n        let mask = (0..self.k).fold(0, |m, i| m | 1 << (h >> (5 * i) & 31));\n        (block as usize, mask)\n    }\n\n    pub fn insert(&mut self, word: &str) {\n        let (block, mask) = self.spot(word);\n        self.blocks[block] |= mask;\n    }\n\n    /// `false` je sigurno, a `true` znači samo „možda“.\n    pub fn contains(&self, word: &str) -> bool {\n        let (block, mask) = self.spot(word);\n        // Jedno čitanje memorije i jedno poređenje, za sve bitove.\n        self.blocks[block] & mask == mask\n    }\n}\n",
  "bloom": "/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    // Viši bitovi se spuste, da i donji zavise od svih slova.\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Samo bitovi. Nijedna reč nije sačuvana.\npub struct Filter {\n    words: Vec<u64>,\n    bits: u64,\n    /// Koliko bitova obeleži svaka reč, najviše 64.\n    k: u64,\n}\n\nimpl Filter {\n    pub fn new(bits: usize, k: u64) -> Filter {\n        let words = vec![0; bits.div_ceil(64).max(1)];\n        let bits = words.len() as u64 * 64;\n        Filter { words, bits, k }\n    }\n\n    /// Prvo mesto i korak: ostala mesta su mesto + korak, ukrug.\n    fn start(&self, word: &str) -> (u64, u64) {\n        let h = hash(word);\n        // Korak je neparan, pa se mesta jedne reči ne ponavljaju.\n        (h % self.bits, (h >> 32 | 1) % self.bits)\n    }\n\n    pub fn insert(&mut self, word: &str) {\n        let (mut at, step) = self.start(word);\n        for _ in 0..self.k {\n            // Bit koji je već 1 ostaje 1, ma čiji bio.\n            self.words[(at / 64) as usize] |= 1 << (at % 64);\n            at = (at + step) % self.bits;\n        }\n    }\n\n    /// `false` je sigurno, a `true` znači samo „možda“.\n    pub fn contains(&self, word: &str) -> bool {\n        let (mut at, step) = self.start(word);\n        for _ in 0..self.k {\n            if self.words[(at / 64) as usize] >> (at % 64) & 1 == 0 {\n                // Da je reč dodata, i ovaj bit bi bio 1.\n                return false;\n            }\n            at = (at + step) % self.bits;\n        }\n        true\n    }\n}\n",
  "exact": "use std::collections::HashSet;\n\n/// Tačan skup: pamti svaku reč celu.\n#[derive(Default)]\npub struct Seen {\n    words: HashSet<String>,\n}\n\nimpl Seen {\n    pub fn insert(&mut self, word: &str) {\n        // Reč se kopira, jer skup mora da bude njen vlasnik.\n        self.words.insert(word.to_string());\n    }\n\n    /// Uvek tačan odgovor, jer se poredi sama reč.\n    pub fn contains(&self, word: &str) -> bool {\n        self.words.contains(word)\n    }\n}\n"
 },
 "bench": {
  "nema": [
   {
    "n": 100,
    "exact": 47736.3633,
    "bloom": 64120.9844,
    "blocked": 39110.5703
   },
   {
    "n": 1000,
    "exact": 45895.4844,
    "bloom": 64360.5,
    "blocked": 38969.2539
   },
   {
    "n": 10000,
    "exact": 46527.293,
    "bloom": 64681.3203,
    "blocked": 38844.8555
   },
   {
    "n": 100000,
    "exact": 51497.5156,
    "bloom": 66865.9375,
    "blocked": 38816.2109
   },
   {
    "n": 1000000,
    "exact": 49003.8125,
    "bloom": 76038.7031,
    "blocked": 39319.2617
   }
  ],
  "ima": [
   {
    "n": 100,
    "exact": 48246.2344,
    "bloom": 86778.4609,
    "blocked": 39461.9414
   },
   {
    "n": 1000,
    "exact": 48146.6602,
    "bloom": 87439.1875,
    "blocked": 39062.8281
   },
   {
    "n": 10000,
    "exact": 56635.5078,
    "bloom": 87085.6406,
    "blocked": 38786.75
   },
   {
    "n": 100000,
    "exact": 79846.5,
    "bloom": 87488.8359,
    "blocked": 38854.6758
   },
   {
    "n": 1000000,
    "exact": 190269.9844,
    "bloom": 88567.5078,
    "blocked": 39317.082
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "exact": 152462.0605,
    "bloom": 82000.1562,
    "blocked": 22916.062
   },
   {
    "n": 1000,
    "exact": 180100.9375,
    "bloom": 83879.6406,
    "blocked": 23707.5
   },
   {
    "n": 10000,
    "exact": 175776.675,
    "bloom": 84256.7625,
    "blocked": 25773.2281
   },
   {
    "n": 100000,
    "exact": 188854.86,
    "bloom": 85235.02,
    "blocked": 26565.1025
   },
   {
    "n": 1000000,
    "exact": 519252.7,
    "bloom": 86675.355,
    "blocked": 27322.249
   }
  ],
  "memorija": [
   {
    "n": 100,
    "exact": 43.07,
    "bloom": 1.28,
    "blocked": 1.28
   },
   {
    "n": 1000,
    "exact": 62.258,
    "bloom": 1.256,
    "blocked": 1.252
   },
   {
    "n": 10000,
    "exact": 51.9627,
    "bloom": 1.2504,
    "blocked": 1.25
   },
   {
    "n": 100000,
    "exact": 43.7722,
    "bloom": 1.25,
    "blocked": 1.25
   },
   {
    "n": 1000000,
    "exact": 63.4239,
    "bloom": 1.25,
    "blocked": 1.25
   }
  ],
  "lazni": [
   {
    "n": 4,
    "exact": 0,
    "bloom": 14.717,
    "blocked": 16.541
   },
   {
    "n": 6,
    "exact": 0,
    "bloom": 5.6145,
    "blocked": 8.1648
   },
   {
    "n": 8,
    "exact": 0,
    "bloom": 2.1487,
    "blocked": 4.6114
   },
   {
    "n": 10,
    "exact": 0,
    "bloom": 0.8104,
    "blocked": 2.6605
   },
   {
    "n": 12,
    "exact": 0,
    "bloom": 0.3097,
    "blocked": 1.6702
   },
   {
    "n": 16,
    "exact": 0,
    "bloom": 0.0445,
    "blocked": 0.8077
   }
  ]
 },
 "concepts": []
};
