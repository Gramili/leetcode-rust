// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "conservative": "/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    h ^ (h >> 32)\n}\n\npub struct Sketch {\n    counts: Vec<u64>,\n    width: usize,\n}\n\nimpl Sketch {\n    pub fn new(width: usize, rows: usize) -> Self {\n        let width = width.next_power_of_two();\n        Self {\n            counts: vec![0; width * rows],\n            width,\n        }\n    }\n\n    /// Po jedno mesto u svakom redu, isto kao u običnom.\n    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {\n        let (h, width) = (hash(word), self.width);\n        (0..self.counts.len() / width).map(move |row| {\n            let salt = (row as u64 + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            let mixed = (h ^ salt).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n            row * width + ((mixed ^ (mixed >> 32)) as usize & (width - 1))\n        })\n    }\n\n    pub fn add(&mut self, word: &str) {\n        // Pre ovog dodavanja reč je viđena najviše ovoliko puta.\n        let new = self.count(word) + 1;\n        for at in self.places(word) {\n            // Brojač koji je već viši podigle su druge reči.\n            self.counts[at] = self.counts[at].max(new);\n        }\n    }\n\n    /// Nije ispravno: brojač možda nikad nije ni bio podignut za ovu reč.\n    pub fn remove(&mut self, word: &str) {\n        for at in self.places(word) {\n            self.counts[at] = self.counts[at].saturating_sub(1);\n        }\n    }\n\n    pub fn count(&self, word: &str) -> u64 {\n        let mine = self.places(word).map(|at| self.counts[at]);\n        mine.min().unwrap_or(0)\n    }\n}\n",
  "exact": "use std::collections::HashMap;\n\n#[derive(Default)]\npub struct Counter {\n    counts: HashMap<String, u64>,\n}\n\nimpl Counter {\n    pub fn add(&mut self, word: &str) {\n        if let Some(count) = self.counts.get_mut(word) {\n            *count += 1;\n            return;\n        }\n        // Prvi put viđena reč mora da se sačuva cela.\n        self.counts.insert(word.to_string(), 1);\n    }\n\n    /// Povlači jedno ranije dodavanje iste reči.\n    pub fn remove(&mut self, word: &str) {\n        if let Some(count) = self.counts.get_mut(word) {\n            *count -= 1;\n            if *count == 0 {\n                self.counts.remove(word);\n            }\n        }\n    }\n\n    pub fn count(&self, word: &str) -> u64 {\n        self.counts.get(word).copied().unwrap_or(0)\n    }\n}\n",
  "sketch": "/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    h ^ (h >> 32)\n}\n\npub struct Sketch {\n    /// Svi redovi jedan za drugim, svaki sa `width` brojača.\n    counts: Vec<u64>,\n    /// Stepen dvojke, da izbor mesta bude maska umesto deljenja.\n    width: usize,\n}\n\nimpl Sketch {\n    pub fn new(width: usize, rows: usize) -> Self {\n        let width = width.next_power_of_two();\n        Self {\n            counts: vec![0; width * rows],\n            width,\n        }\n    }\n\n    /// Višak je najviše `share` svih dodavanja, a veći od toga dobije u\n    /// proseku najviše `risk` pitanja: 0.001 i 0.01 su 0,1 % i 1 %.\n    pub fn with_error(share: f64, risk: f64) -> Self {\n        let width = (std::f64::consts::E / share).ceil();\n        let rows = (1.0 / risk).ln().ceil();\n        Self::new(width as usize, rows as usize)\n    }\n\n    /// Po jedno mesto u svakom redu. Svaki red isti broj meša drugačije,\n    /// pa reči koje se sudare u jednom u drugom najčešće nisu zajedno.\n    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {\n        let (h, width) = (hash(word), self.width);\n        (0..self.counts.len() / width).map(move |row| {\n            let salt = (row as u64 + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            let mixed = (h ^ salt).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n            row * width + ((mixed ^ (mixed >> 32)) as usize & (width - 1))\n        })\n    }\n\n    pub fn add(&mut self, word: &str) {\n        for at in self.places(word) {\n            self.counts[at] += 1;\n        }\n    }\n\n    /// Povlači jedno ranije dodavanje iste reči.\n    pub fn remove(&mut self, word: &str) {\n        for at in self.places(word) {\n            self.counts[at] -= 1;\n        }\n    }\n\n    /// Nikad manje od pravog broja, a najčešće tačno ili malo više.\n    pub fn count(&self, word: &str) -> u64 {\n        // Svaki red preteruje za tuđa dodavanja, pa je najmanji najbliži.\n        let mine = self.places(word).map(|at| self.counts[at]);\n        mine.min().unwrap_or(0)\n    }\n\n    /// Dodaje sve što je izbrojao drugi, iste veličine.\n    pub fn merge(&mut self, other: &Sketch) {\n        assert_eq!(self.width, other.width);\n        assert_eq!(self.counts.len(), other.counts.len());\n        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {\n            *mine += theirs;\n        }\n    }\n}\n"
 },
 "bench": {
  "dodavanje": [
   {
    "n": 100,
    "exact": 45224.66,
    "sketch": 32882.453,
    "conservative": 54640.766
   },
   {
    "n": 1000,
    "exact": 47225.68,
    "sketch": 34173.906,
    "conservative": 56896.312
   },
   {
    "n": 10000,
    "exact": 54113.438,
    "sketch": 35518.285,
    "conservative": 57946.879
   },
   {
    "n": 100000,
    "exact": 60863.703,
    "sketch": 36599.41,
    "conservative": 60361.473
   },
   {
    "n": 1000000,
    "exact": 83816.352,
    "sketch": 36883.668,
    "conservative": 62058.855
   }
  ],
  "pitanje": [
   {
    "n": 100,
    "exact": 42192.441,
    "sketch": 31554.168,
    "conservative": 31613.367
   },
   {
    "n": 1000,
    "exact": 43517.449,
    "sketch": 32468.336,
    "conservative": 32599.008
   },
   {
    "n": 10000,
    "exact": 50131.043,
    "sketch": 33604.02,
    "conservative": 35043.879
   },
   {
    "n": 100000,
    "exact": 59406.113,
    "sketch": 34205.008,
    "conservative": 33925.383
   },
   {
    "n": 1000000,
    "exact": 82122.242,
    "sketch": 34173.359,
    "conservative": 28975.488
   }
  ],
  "memorija": [
   {
    "n": 100,
    "exact": 5316,
    "sketch": 2097152,
    "conservative": 2097152
   },
   {
    "n": 1000,
    "exact": 78613,
    "sketch": 2097152,
    "conservative": 2097152
   },
   {
    "n": 10000,
    "exact": 650542,
    "sketch": 2097152,
    "conservative": 2097152
   },
   {
    "n": 100000,
    "exact": 5425495,
    "sketch": 2097152,
    "conservative": 2097152
   },
   {
    "n": 1000000,
    "exact": 80203237,
    "sketch": 2097152,
    "conservative": 2097152
   }
  ],
  "visak": [
   {
    "n": 1024,
    "sketch": 375.964,
    "conservative": 219.621,
    "bound": 2654.6,
    "over": 0,
    "over_conservative": 0
   },
   {
    "n": 4096,
    "sketch": 64.43,
    "conservative": 36.214,
    "bound": 663.6,
    "over": 0,
    "over_conservative": 0
   },
   {
    "n": 16384,
    "sketch": 8.683,
    "conservative": 4.387,
    "bound": 165.9,
    "over": 0,
    "over_conservative": 0
   },
   {
    "n": 65536,
    "sketch": 0.541,
    "conservative": 0.22,
    "bound": 41.5,
    "over": 0.002,
    "over_conservative": 0
   },
   {
    "n": 262144,
    "sketch": 0.007,
    "conservative": 0.003,
    "bound": 10.4,
    "over": 0,
    "over_conservative": 0
   }
  ]
 },
 "concepts": []
};
