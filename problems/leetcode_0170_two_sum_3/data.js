// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "pub struct TwoSum {\n    numbers: Vec<i32>,\n}\n\nimpl TwoSum {\n    pub fn new() -> Self {\n        TwoSum {\n            numbers: Vec::new(),\n        }\n    }\n\n    pub fn add(&mut self, number: i32) {\n        self.numbers.push(number);\n    }\n\n    pub fn find(&self, value: i32) -> bool {\n        let n = self.numbers.len();\n        for i in 0..n {\n            for j in i + 1..n {\n                // Zbir dva broja iz [−10⁵, 10⁵] staje u i32.\n                if self.numbers[i] + self.numbers[j] == value {\n                    return true;\n                }\n            }\n        }\n        false\n    }\n}\n\nimpl Default for TwoSum {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "count_map": "use std::collections::HashMap;\n\npub struct TwoSum {\n    counts: HashMap<i32, u32>,\n}\n\nimpl TwoSum {\n    pub fn new() -> Self {\n        TwoSum {\n            counts: HashMap::new(),\n        }\n    }\n\n    pub fn add(&mut self, number: i32) {\n        *self.counts.entry(number).or_insert(0) += 1;\n    }\n\n    pub fn find(&self, value: i32) -> bool {\n        for (&x, &count) in &self.counts {\n            // value − x u i64: za value = i32::MAX i x < 0 i32 bi se prelio.\n            let need = i64::from(value) - i64::from(x);\n            // Dopuna van opsega i32 sigurno nije dodata.\n            let Ok(need) = i32::try_from(need) else {\n                continue;\n            };\n            let found = if need == x {\n                // Isti broj: mora biti dodat bar dvaput.\n                count >= 2\n            } else {\n                self.counts.contains_key(&need)\n            };\n            if found {\n                return true;\n            }\n        }\n        false\n    }\n}\n\nimpl Default for TwoSum {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "pair_sums": "const LIMIT: i32 = 100_000;\n/// Mogućih brojeva ima 2·10⁵ + 1, a mogućih zbirova 4·10⁵ + 1.\nconst NUMBERS: usize = 2 * LIMIT as usize + 1;\nconst SUMS: usize = 4 * LIMIT as usize + 1;\n\n/// Niz bitova; bit k je u reči k / 64, na mestu k % 64.\nfn get(bits: &[u64], k: usize) -> bool {\n    bits[k / 64] >> (k % 64) & 1 == 1\n}\n\nfn set(bits: &mut [u64], k: usize) {\n    bits[k / 64] |= 1 << (k % 64);\n}\n\npub struct TwoSum {\n    // Bit k: postoje dva dodata broja sa zbirom k − 2·10⁵.\n    sums: Vec<u64>,\n    // Bit broj + 10⁵: broj je dodat bar jednom, odnosno bar dvaput.\n    once: Vec<u64>,\n    twice: Vec<u64>,\n    // Različiti dodati brojevi, redom dodavanja.\n    distinct: Vec<i32>,\n}\n\nimpl TwoSum {\n    pub fn new() -> Self {\n        TwoSum {\n            sums: vec![0; SUMS.div_ceil(64)],\n            once: vec![0; NUMBERS.div_ceil(64)],\n            twice: vec![0; NUMBERS.div_ceil(64)],\n            distinct: Vec::new(),\n        }\n    }\n\n    pub fn add(&mut self, number: i32) {\n        let slot = (number + LIMIT) as usize;\n        // Mesto zbira number + other u nizu bitova.\n        let at = |other: i32| (number + other + 2 * LIMIT) as usize;\n        if !get(&self.once, slot) {\n            // Nov broj: zbir sa svakim ranijim različitim brojem.\n            for &other in &self.distinct {\n                set(&mut self.sums, at(other));\n            }\n            set(&mut self.once, slot);\n            self.distinct.push(number);\n        } else if !get(&self.twice, slot) {\n            // Drugi primerak: tek sada postoji zbir number + number.\n            set(&mut self.sums, at(number));\n            set(&mut self.twice, slot);\n        }\n        // Treći i dalji primerak ne donose nov zbir.\n    }\n\n    pub fn find(&self, value: i32) -> bool {\n        // Zbir van [−2·10⁵, 2·10⁵] ne može da nastane.\n        if !(-2 * LIMIT..=2 * LIMIT).contains(&value) {\n            return false;\n        }\n        get(&self.sums, (value + 2 * LIMIT) as usize)\n    }\n}\n\nimpl Default for TwoSum {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted_vec": "pub struct TwoSum {\n    sorted: Vec<i32>,\n}\n\nimpl TwoSum {\n    pub fn new() -> Self {\n        TwoSum { sorted: Vec::new() }\n    }\n\n    pub fn add(&mut self, number: i32) {\n        // Prvo mesto sa većim brojem: tu broj ulazi, a niz ostaje uređen.\n        let at = self.sorted.partition_point(|&x| x <= number);\n        // Umetanje pomera sve desno od mesta, jednim kopiranjem.\n        self.sorted.insert(at, number);\n    }\n\n    pub fn find(&self, value: i32) -> bool {\n        if self.sorted.len() < 2 {\n            return false;\n        }\n        let (mut l, mut r) = (0, self.sorted.len() - 1);\n        while l < r {\n            let sum = self.sorted[l] + self.sorted[r];\n            if sum == value {\n                return true;\n            }\n            // Premalo: levi ne stiže ni sa najvećim. Previše: obrnuto.\n            if sum < value {\n                l += 1;\n            } else {\n                r -= 1;\n            }\n        }\n        false\n    }\n}\n\nimpl Default for TwoSum {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "many_adds": [
   {
    "n": 10,
    "all_pairs": 115.9,
    "sorted_vec": 121.5,
    "count_map": 145.9,
    "pair_sums": 422
   },
   {
    "n": 30,
    "all_pairs": 49.7,
    "sorted_vec": 55.4,
    "count_map": 84,
    "pair_sums": 165.8
   },
   {
    "n": 100,
    "all_pairs": 83.1,
    "sorted_vec": 47.4,
    "count_map": 93.4,
    "pair_sums": 113.5
   },
   {
    "n": 300,
    "all_pairs": 516.9,
    "sorted_vec": 77.2,
    "count_map": 191.4,
    "pair_sums": 197.2
   },
   {
    "n": 1000,
    "all_pairs": 5500.8,
    "sorted_vec": 184.1,
    "count_map": 583,
    "pair_sums": 760.7
   },
   {
    "n": 3000,
    "all_pairs": null,
    "sorted_vec": 456.8,
    "count_map": 1411.4,
    "pair_sums": 1980
   },
   {
    "n": 10000,
    "all_pairs": null,
    "sorted_vec": 1547.9,
    "count_map": 4370.2,
    "pair_sums": 6128.1
   }
  ],
  "half": [
   {
    "n": 10,
    "all_pairs": 123.2,
    "sorted_vec": 124.7,
    "count_map": 157.8,
    "pair_sums": 475.5
   },
   {
    "n": 30,
    "all_pairs": 63,
    "sorted_vec": 62.5,
    "count_map": 123.2,
    "pair_sums": 176.5
   },
   {
    "n": 100,
    "all_pairs": 154.5,
    "sorted_vec": 70.9,
    "count_map": 200,
    "pair_sums": 82.7
   },
   {
    "n": 300,
    "all_pairs": 1006.3,
    "sorted_vec": 160.8,
    "count_map": 498.1,
    "pair_sums": 92.2
   },
   {
    "n": 1000,
    "all_pairs": 9882.8,
    "sorted_vec": 467.6,
    "count_map": 1593.4,
    "pair_sums": 226
   },
   {
    "n": 3000,
    "all_pairs": null,
    "sorted_vec": 1223.6,
    "count_map": 4024.5,
    "pair_sums": 615.8
   },
   {
    "n": 10000,
    "all_pairs": null,
    "sorted_vec": 3691.7,
    "count_map": 11745,
    "pair_sums": 2002.5
   }
  ],
  "many_finds": [
   {
    "n": 10,
    "all_pairs": 118.1,
    "sorted_vec": 118.2,
    "count_map": 145.5,
    "pair_sums": 459.9
   },
   {
    "n": 30,
    "all_pairs": 48.4,
    "sorted_vec": 48.3,
    "count_map": 85.5,
    "pair_sums": 162.1
   },
   {
    "n": 100,
    "all_pairs": 37.8,
    "sorted_vec": 33.6,
    "count_map": 107.1,
    "pair_sums": 54.3
   },
   {
    "n": 300,
    "all_pairs": 106.7,
    "sorted_vec": 61.8,
    "count_map": 199.6,
    "pair_sums": 23.8
   },
   {
    "n": 1000,
    "all_pairs": 860.3,
    "sorted_vec": 171.4,
    "count_map": 584.3,
    "pair_sums": 18.9
   },
   {
    "n": 3000,
    "all_pairs": null,
    "sorted_vec": 476.4,
    "count_map": 1640,
    "pair_sums": 31
   },
   {
    "n": 10000,
    "all_pairs": null,
    "sorted_vec": 1493.5,
    "count_map": 5177,
    "pair_sums": 89.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Default",
     "default.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "try_from",
     "try-from.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ]
   ]
  ]
 ]
};
