// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "exact": "use std::collections::HashSet;\n\n#[derive(Default)]\npub struct Counter {\n    seen: HashSet<String>,\n}\n\nimpl Counter {\n    pub fn add(&mut self, word: &str) {\n        // Kopija se pravi samo za reč koja još nije u skupu.\n        if !self.seen.contains(word) {\n            self.seen.insert(word.to_string());\n        }\n    }\n\n    pub fn count(&self) -> f64 {\n        self.seen.len() as f64\n    }\n\n    pub fn merge(&mut self, other: &Counter) {\n        self.seen.extend(other.seen.iter().cloned());\n    }\n}\n",
  "hyperloglog": "/// Broj od 64 bita iz cele reči: FNV-1a, pa mešanje, da svaki bit rezultata\n/// zavisi od svih slova.\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    h = (h ^ (h >> 33)).wrapping_mul(0xFF51_AFD7_ED55_8CCD);\n    h = (h ^ (h >> 33)).wrapping_mul(0xC4CE_B9FE_1A85_EC53);\n    h ^ (h >> 33)\n}\n\npub struct Counter {\n    registers: Vec<u8>,\n    /// Toliko prvih bitova heša bira registar.\n    index_bits: u32,\n}\n\nimpl Counter {\n    /// 2^index_bits registara: 4 daje 16, a 14 daje 16.384.\n    pub fn new(index_bits: u32) -> Self {\n        assert!((4..=16).contains(&index_bits));\n        Self {\n            registers: vec![0; 1 << index_bits],\n            index_bits,\n        }\n    }\n\n    pub fn add(&mut self, word: &str) {\n        let h = hash(word);\n        let at = (h >> (64 - self.index_bits)) as usize;\n        // Ostatak heša ide na početak, i broji se mesto prve jedinice.\n        let rest = h << self.index_bits;\n        let rank = rest.leading_zeros().min(64 - self.index_bits) + 1;\n        self.registers[at] = self.registers[at].max(rank as u8);\n    }\n\n    /// Koliko registara ima koju vrednost: ima ih mnogo, a vrednosti malo.\n    fn histogram(&self) -> [u32; 64] {\n        let mut counts = [0; 64];\n        for &register in &self.registers {\n            counts[usize::from(register)] += 1;\n        }\n        counts\n    }\n\n    /// Procena bez ispravke, iz harmonijske sredine.\n    pub fn raw(&self) -> f64 {\n        let m = self.registers.len() as f64;\n        let alpha = match self.registers.len() {\n            16 => 0.673,\n            32 => 0.697,\n            64 => 0.709,\n            _ => 0.7213 / (1.0 + 1.079 / m),\n        };\n        // Registar r govori „2^r“, a sabiraju se recipročne vrednosti.\n        let mut sum = 0.0;\n        for (r, n) in (0..).zip(self.histogram()) {\n            sum += f64::from(n) * 0.5f64.powi(r);\n        }\n        alpha * m * m / sum\n    }\n\n    pub fn count(&self) -> f64 {\n        let (raw, m) = (self.raw(), self.registers.len() as f64);\n        let empty = self.histogram()[0];\n        // Dok ima praznih registara, njihov udeo govori više od nizova.\n        if raw <= 2.5 * m && empty > 0 {\n            return m * (m / f64::from(empty)).ln();\n        }\n        raw\n    }\n\n    /// Isto kao da je sve reči video jedan brojač.\n    pub fn merge(&mut self, other: &Counter) {\n        assert_eq!(self.index_bits, other.index_bits);\n        let pairs = self.registers.iter_mut().zip(&other.registers);\n        for (mine, theirs) in pairs {\n            *mine = (*mine).max(*theirs);\n        }\n    }\n}\n",
  "linear": "/// Broj od 64 bita iz cele reči: FNV-1a, pa mešanje, da svaki bit rezultata\n/// zavisi od svih slova.\nfn hash(word: &str) -> u64 {\n    let mut h = 0xCBF2_9CE4_8422_2325u64;\n    for byte in word.bytes() {\n        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);\n    }\n    h = (h ^ (h >> 33)).wrapping_mul(0xFF51_AFD7_ED55_8CCD);\n    h = (h ^ (h >> 33)).wrapping_mul(0xC4CE_B9FE_1A85_EC53);\n    h ^ (h >> 33)\n}\n\npub struct Counter {\n    words: Vec<u64>,\n}\n\nimpl Counter {\n    /// Broj bitova je stepen dvojke, najmanje 64.\n    pub fn new(bits: usize) -> Self {\n        assert!(bits.is_power_of_two() && bits >= 64);\n        Self {\n            words: vec![0; bits / 64],\n        }\n    }\n\n    pub fn add(&mut self, word: &str) {\n        let at = hash(word) as usize & (self.words.len() * 64 - 1);\n        // Ista reč pali isti bit, pa ponavljanje ne menja ništa.\n        self.words[at / 64] |= 1 << (at % 64);\n    }\n\n    pub fn count(&self) -> f64 {\n        let zeros: u32 = self.words.iter().map(|w| w.count_zeros()).sum();\n        let bits = self.words.len() as f64 * 64.0;\n        // Puna bitmapa ne govori ništa; računa se kao da je ostala jedna\n        // nula, pa je ovo najveći broj koji uopšte ume da kaže.\n        bits * (bits / f64::from(zeros.max(1))).ln()\n    }\n\n    /// Unija dva skupa bitova je bitmapa unije reči.\n    pub fn merge(&mut self, other: &Counter) {\n        assert_eq!(self.words.len(), other.words.len());\n        for (mine, theirs) in self.words.iter_mut().zip(&other.words) {\n            *mine |= theirs;\n        }\n    }\n}\n"
 },
 "bench": {
  "dodavanje": [
   {
    "n": 100,
    "exact": 30151.41,
    "linear": 19146.898,
    "hyperloglog": 20987.645
   },
   {
    "n": 1000,
    "exact": 31874.168,
    "linear": 20217.791,
    "hyperloglog": 22131.377
   },
   {
    "n": 10000,
    "exact": 46230.219,
    "linear": 21440.365,
    "hyperloglog": 23147.025
   },
   {
    "n": 100000,
    "exact": 71611.648,
    "linear": 22586.824,
    "hyperloglog": 24623.17
   },
   {
    "n": 1000000,
    "exact": 168767.578,
    "linear": 22223.721,
    "hyperloglog": 24310.674
   }
  ],
  "procena": [
   {
    "n": 100,
    "exact": 1.131,
    "linear": 2090.143,
    "hyperloglog": 54508.041
   },
   {
    "n": 1000,
    "exact": 1.225,
    "linear": 2101.823,
    "hyperloglog": 51738.48
   },
   {
    "n": 10000,
    "exact": 1.132,
    "linear": 2098.89,
    "hyperloglog": 30736.626
   },
   {
    "n": 100000,
    "exact": 1.125,
    "linear": 2105.542,
    "hyperloglog": 21611.539
   },
   {
    "n": 1000000,
    "exact": 1.13,
    "linear": 2103.325,
    "hyperloglog": 21517.259
   }
  ],
  "memorija": [
   {
    "n": 100,
    "exact": 4406,
    "linear": 16384,
    "hyperloglog": 16384
   },
   {
    "n": 1000,
    "exact": 64106,
    "linear": 16384,
    "hyperloglog": 16384
   },
   {
    "n": 10000,
    "exact": 548506,
    "linear": 16384,
    "hyperloglog": 16384
   },
   {
    "n": 100000,
    "exact": 4765706,
    "linear": 16384,
    "hyperloglog": 16384
   },
   {
    "n": 1000000,
    "exact": 68317706,
    "linear": 16384,
    "hyperloglog": 16384
   }
  ],
  "greska": [
   {
    "n": 100,
    "linear": 0.203,
    "hyperloglog": 0.519,
    "mean": 0.02,
    "trials": 1000
   },
   {
    "n": 1000,
    "linear": 0.197,
    "hyperloglog": 0.526,
    "mean": 0.002,
    "trials": 1000
   },
   {
    "n": 10000,
    "linear": 0.197,
    "hyperloglog": 0.576,
    "mean": 0.089,
    "trials": 400
   },
   {
    "n": 45000,
    "linear": 0.204,
    "hyperloglog": 1.766,
    "mean": 1.647,
    "trials": 200
   },
   {
    "n": 100000,
    "linear": 0.204,
    "hyperloglog": 0.788,
    "mean": 0.039,
    "trials": 100
   },
   {
    "n": 1000000,
    "linear": 1.559,
    "hyperloglog": 0.88,
    "mean": -0.121,
    "trials": 40
   },
   {
    "n": 3000000,
    "linear": 48.517,
    "hyperloglog": 0.689,
    "mean": -0.073,
    "trials": 20
   }
  ]
 },
 "concepts": []
};
