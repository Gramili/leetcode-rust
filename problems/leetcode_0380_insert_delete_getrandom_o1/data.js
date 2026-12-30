// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_set_only": "use std::collections::HashSet;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct RandomizedSet {\n    values: HashSet<i32>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedSet {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedSet {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: HashSet::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        self.values.insert(val)\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        self.values.remove(&val)\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        // Do k-tog se stiže samo redom, preko svih mesta u tabeli.\n        let mut members = self.values.iter().copied();\n        members.nth(k).expect(\"skup nije prazan\")\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "list_and_places": "use std::collections::HashMap;\nuse std::collections::hash_map::{Entry, RandomState};\nuse std::hash::BuildHasher;\n\npub struct RandomizedSet {\n    // Svi članovi, jedan do drugog, bilo kojim redom.\n    values: Vec<i32>,\n    // Za svakog člana njegovo mesto u nizu.\n    place: HashMap<i32, usize>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedSet {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedSet {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: Vec::new(),\n            place: HashMap::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        let Entry::Vacant(spot) = self.place.entry(val) else {\n            return false;\n        };\n        // Novi ide na kraj, a to mesto je sadašnja dužina niza.\n        spot.insert(self.values.len());\n        self.values.push(val);\n        true\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        // Prvo iz mape: ona kaže gde je rupa.\n        let Some(hole) = self.place.remove(&val) else {\n            return false;\n        };\n        // Poslednji prelazi u rupu, a niz se skrati za jedan.\n        self.values.swap_remove(hole);\n        // Ako je obrisan baš poslednji, u rupi nema nikoga.\n        if let Some(&moved) = self.values.get(hole) {\n            self.place.insert(moved, hole);\n        }\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "list_only": "use std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct RandomizedSet {\n    // Svi članovi, jedan do drugog, bilo kojim redom.\n    values: Vec<i32>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedSet {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedSet {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: Vec::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        if self.values.contains(&val) {\n            return false;\n        }\n        self.values.push(val);\n        true\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        let Some(hole) = self.values.iter().position(|&x| x == val) else {\n            return false;\n        };\n        // Na upražnjeno mesto dolazi poslednji, pa nema pomeranja.\n        self.values.swap_remove(hole);\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "hash_set_only": 21.3,
    "list_only": 9.2,
    "list_and_places": 23.5,
    "quick_hash": 12.6
   },
   {
    "n": 100,
    "hash_set_only": 48.5,
    "list_only": 20.3,
    "list_and_places": 27.6,
    "quick_hash": 15.5
   },
   {
    "n": 1000,
    "hash_set_only": 250.9,
    "list_only": 150.1,
    "list_and_places": 31.1,
    "quick_hash": 18.2
   },
   {
    "n": 10000,
    "hash_set_only": 1710,
    "list_only": 1410.6,
    "list_and_places": 33.3,
    "quick_hash": 21
   },
   {
    "n": 100000,
    "hash_set_only": 19106.8,
    "list_only": 15724.7,
    "list_and_places": 41.4,
    "quick_hash": 26.1
   }
  ],
  "draw": [
   {
    "n": 10,
    "hash_set_only": 20.7,
    "list_only": 5.2,
    "list_and_places": 5.3,
    "quick_hash": 4
   },
   {
    "n": 100,
    "hash_set_only": 45.3,
    "list_only": 5.2,
    "list_and_places": 5.3,
    "quick_hash": 3.9
   },
   {
    "n": 1000,
    "hash_set_only": 308.2,
    "list_only": 5.2,
    "list_and_places": 5.3,
    "quick_hash": 4
   },
   {
    "n": 10000,
    "hash_set_only": 4523.2,
    "list_only": 8.5,
    "list_and_places": 8.6,
    "quick_hash": 7.2
   },
   {
    "n": 100000,
    "hash_set_only": 55662.9,
    "list_only": 10.1,
    "list_and_places": 10.2,
    "quick_hash": 8.6
   }
  ],
  "shrunk": [
   {
    "n": 10,
    "hash_set_only": 428.4,
    "list_only": 6.2,
    "list_and_places": 5.3,
    "quick_hash": 4
   },
   {
    "n": 100,
    "hash_set_only": 451.2,
    "list_only": 5.2,
    "list_and_places": 5.3,
    "quick_hash": 4
   },
   {
    "n": 1000,
    "hash_set_only": 598.7,
    "list_only": 5.2,
    "list_and_places": 5.3,
    "quick_hash": 4
   },
   {
    "n": 10000,
    "hash_set_only": 4493.1,
    "list_only": 8.5,
    "list_and_places": 8.6,
    "quick_hash": 7.2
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
    ],
    [
     "Random numbers",
     "slucajni-brojevi.html"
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
     "Hash table",
     "hes-tabela.html"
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
     "HashSet",
     "hashset.html"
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
     "if let",
     "if-let.html"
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
     "position",
     "position.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
