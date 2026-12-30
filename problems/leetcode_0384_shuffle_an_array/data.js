// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "draw_from_list": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Početni redosled; shuffle ga ne menja.\n    original: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        Self {\n            original: nums,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn reset(&self) -> Vec<i32> {\n        self.original.clone()\n    }\n\n    pub fn shuffle(&self) -> Vec<i32> {\n        // Oni koji još nisu izvučeni.\n        let mut rest = self.original.clone();\n        let mut mixed = Vec::with_capacity(rest.len());\n        while !rest.is_empty() {\n            let k = self.below(rest.len());\n            // remove zatvori rupu: svi iza k se pomere ulevo.\n            mixed.push(rest.remove(k));\n        }\n        mixed\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "fisher_yates": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Početni redosled; shuffle ga ne menja.\n    original: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        Self {\n            original: nums,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn reset(&self) -> Vec<i32> {\n        self.original.clone()\n    }\n\n    pub fn shuffle(&self) -> Vec<i32> {\n        let mut nums = self.original.clone();\n        // Poslednjem ostaje samo njegovo mesto, pa se preskače.\n        for i in 0..nums.len().saturating_sub(1) {\n            // Bira se samo od i nadalje; levo od i je već rešeno.\n            let k = i + self.below(nums.len() - i);\n            nums.swap(i, k);\n        }\n        nums\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "random_keys": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Početni redosled; shuffle ga ne menja.\n    original: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        Self {\n            original: nums,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn reset(&self) -> Vec<i32> {\n        self.original.clone()\n    }\n\n    pub fn shuffle(&self) -> Vec<i32> {\n        // Ključ se izvlači jednom po broju, pre sortiranja.\n        let mut keyed: Vec<(u64, i32)> = self.original.iter().map(|&x| (self.next(), x)).collect();\n        keyed.sort_unstable_by_key(|&(key, _)| key);\n        // Ključevi su odradili svoje, ostaju brojevi.\n        keyed.into_iter().map(|(_, x)| x).collect()\n    }\n\n    /// Sledećih 64 slučajna bita (SplitMix64).\n    fn next(&self) -> u64 {\n        // Brojač sa stalnim korakom, pa tri mešanja.\n        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n        self.state.set(z);\n        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n        z ^ (z >> 31)\n    }\n}\n"
 },
 "bench": {
  "shuffle": [
   {
    "n": 10,
    "draw_from_list": 159.8,
    "random_keys": 144.6,
    "fisher_yates": 56,
    "in_place": 33.9
   },
   {
    "n": 50,
    "draw_from_list": 750.1,
    "random_keys": 833.6,
    "fisher_yates": 232.1,
    "in_place": 192.3
   },
   {
    "n": 100,
    "draw_from_list": 1717.4,
    "random_keys": 1758.5,
    "fisher_yates": 434.3,
    "in_place": 375.9
   },
   {
    "n": 1000,
    "draw_from_list": 37342.3,
    "random_keys": 20480.8,
    "fisher_yates": 4234.7,
    "in_place": 4489.5
   },
   {
    "n": 10000,
    "draw_from_list": 2656911,
    "random_keys": 245102.4,
    "fisher_yates": 42398.7,
    "in_place": 40252.1
   },
   {
    "n": 100000,
    "draw_from_list": 329366010,
    "random_keys": 2908152,
    "fisher_yates": 492217,
    "in_place": 440438.3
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
     "Math",
     "matematika.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Fisher-Yates shuffle",
     "fiser-jejtsovo-mesanje.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "clone",
     "clone.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "into_iter",
     "into-iter.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
