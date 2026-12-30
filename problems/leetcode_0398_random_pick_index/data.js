// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_then_scan": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    nums: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        Self {\n            nums,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self, target: i32) -> i32 {\n        let count = self.nums.iter().filter(|&&v| v == target).count();\n        // Koliko pojavljivanja treba preskočiti.\n        let mut skip = self.below(count);\n        for (i, &value) in self.nums.iter().enumerate() {\n            if value == target {\n                if skip == 0 {\n                    return i as i32;\n                }\n                skip -= 1;\n            }\n        }\n        unreachable!(\"zadatak garantuje da target postoji\")\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "map_of_places": "use std::cell::Cell;\nuse std::collections::HashMap;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Za svaki broj sva mesta na kojima stoji, od najmanjeg.\n    places: HashMap<i32, Vec<i32>>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        let mut places: HashMap<i32, Vec<i32>> = HashMap::new();\n        for (i, value) in nums.into_iter().enumerate() {\n            places.entry(value).or_default().push(i as i32);\n        }\n        // Sam niz više nije potreban: sve je u mapi.\n        Self {\n            places,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self, target: i32) -> i32 {\n        let list = &self.places[&target];\n        list[self.below(list.len())]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "reservoir": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    nums: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        Self {\n            nums,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self, target: i32) -> i32 {\n        let mut kept = 0;\n        // Koliko je puta target do sada viđen.\n        let mut seen = 0;\n        for (i, &value) in self.nums.iter().enumerate() {\n            if value == target {\n                seen += 1;\n                // Nula je jedna od seen mogućnosti, dakle šansa 1/seen.\n                if self.below(seen) == 0 {\n                    kept = i;\n                }\n            }\n        }\n        kept as i32\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "sorted_places": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    nums: Vec<i32>,\n    // Mesta u nums, uređena po vrednosti koja je na njima.\n    places: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(nums, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {\n        let mut places: Vec<i32> = (0..nums.len() as i32).collect();\n        // Kod istih vrednosti prvo manje mesto, da redosled bude određen.\n        places.sort_unstable_by_key(|&i| (nums[i as usize], i));\n        Self {\n            nums,\n            places,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self, target: i32) -> i32 {\n        let value = |&i: &i32| self.nums[i as usize];\n        // Prvo mesto gde vrednost nije manja, pa prvo gde je veća.\n        let start = self.places.partition_point(|i| value(i) < target);\n        let end = self.places.partition_point(|i| value(i) <= target);\n        self.places[start + self.below(end - start)]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "rare": [
   {
    "n": 10,
    "reservoir": 18,
    "count_then_scan": 24.8,
    "sorted_places": 24.2,
    "map_of_places": 23.6,
    "flat_map": 26.5
   },
   {
    "n": 100,
    "reservoir": 102.3,
    "count_then_scan": 64.6,
    "sorted_places": 45.8,
    "map_of_places": 24.6,
    "flat_map": 21.2
   },
   {
    "n": 1000,
    "reservoir": 733.7,
    "count_then_scan": 546.9,
    "sorted_places": 81,
    "map_of_places": 29,
    "flat_map": 30.2
   },
   {
    "n": 10000,
    "reservoir": 6322.6,
    "count_then_scan": 6349.8,
    "sorted_places": 146.5,
    "map_of_places": 51.2,
    "flat_map": 51.8
   },
   {
    "n": 20000,
    "reservoir": 13163.1,
    "count_then_scan": 11804,
    "sorted_places": 151.2,
    "map_of_places": 61.2,
    "flat_map": 69.9
   }
  ],
  "many": [
   {
    "n": 10,
    "reservoir": 26.7,
    "count_then_scan": 27.3,
    "sorted_places": 28.4,
    "map_of_places": 21.9,
    "flat_map": 23.3
   },
   {
    "n": 100,
    "reservoir": 134.8,
    "count_then_scan": 86.8,
    "sorted_places": 50.1,
    "map_of_places": 24.1,
    "flat_map": 23.3
   },
   {
    "n": 1000,
    "reservoir": 1487.7,
    "count_then_scan": 795.7,
    "sorted_places": 74.4,
    "map_of_places": 24.3,
    "flat_map": 26.6
   },
   {
    "n": 10000,
    "reservoir": 17334.7,
    "count_then_scan": 10178.6,
    "sorted_places": 140.6,
    "map_of_places": 38.6,
    "flat_map": 40.9
   },
   {
    "n": 20000,
    "reservoir": 34627,
    "count_then_scan": 19566.2,
    "sorted_places": 150.8,
    "map_of_places": 45.5,
    "flat_map": 47.6
   }
  ],
  "build_rare": [
   {
    "n": 10,
    "reservoir": 13.1,
    "count_then_scan": 13.1,
    "sorted_places": 112.9,
    "map_of_places": 909,
    "flat_map": 990.4
   },
   {
    "n": 100,
    "reservoir": 16.6,
    "count_then_scan": 17.5,
    "sorted_places": 1848.5,
    "map_of_places": 10496.5,
    "flat_map": 6092.7
   },
   {
    "n": 1000,
    "reservoir": 73.3,
    "count_then_scan": 70.5,
    "sorted_places": 26792.1,
    "map_of_places": 122307,
    "flat_map": 67721.8
   },
   {
    "n": 10000,
    "reservoir": 549.5,
    "count_then_scan": 554.2,
    "sorted_places": 451135,
    "map_of_places": 1097833.2,
    "flat_map": 718724.7
   },
   {
    "n": 20000,
    "reservoir": 1108.6,
    "count_then_scan": 1219.3,
    "sorted_places": 1028525.3,
    "map_of_places": 1702052.5,
    "flat_map": 1488174.7
   }
  ],
  "build_many": [
   {
    "n": 10,
    "reservoir": 13.1,
    "count_then_scan": 13.9,
    "sorted_places": 100.5,
    "map_of_places": 578.6,
    "flat_map": 614
   },
   {
    "n": 100,
    "reservoir": 17.2,
    "count_then_scan": 17.5,
    "sorted_places": 1997.9,
    "map_of_places": 3475.5,
    "flat_map": 2938.8
   },
   {
    "n": 1000,
    "reservoir": 65.1,
    "count_then_scan": 72.5,
    "sorted_places": 26108.9,
    "map_of_places": 24912.7,
    "flat_map": 23581.7
   },
   {
    "n": 10000,
    "reservoir": 549.4,
    "count_then_scan": 553.8,
    "sorted_places": 428551.2,
    "map_of_places": 201608.8,
    "flat_map": 238381.5
   },
   {
    "n": 20000,
    "reservoir": 1098.9,
    "count_then_scan": 1098.5,
    "sorted_places": 909690.5,
    "map_of_places": 398442.4,
    "flat_map": 486859.6
   }
  ],
  "session": [
   {
    "n": 10,
    "reservoir": 214234.7,
    "count_then_scan": 245168.4,
    "sorted_places": 303585.3,
    "map_of_places": 233194.1,
    "flat_map": 245716.4
   },
   {
    "n": 100,
    "reservoir": 955329.5,
    "count_then_scan": 811236,
    "sorted_places": 542651.7,
    "map_of_places": 259465,
    "flat_map": 274862.7
   },
   {
    "n": 1000,
    "reservoir": 6611409,
    "count_then_scan": 6138816,
    "sorted_places": 782219.2,
    "map_of_places": 336773.8,
    "flat_map": 351043.6
   },
   {
    "n": 10000,
    "reservoir": 62943169,
    "count_then_scan": 50053618,
    "sorted_places": 1665493,
    "map_of_places": 1186917.3,
    "flat_map": 980593.5
   },
   {
    "n": 20000,
    "reservoir": 105882687,
    "count_then_scan": 99360530,
    "sorted_places": 2218748,
    "map_of_places": 1834500.5,
    "flat_map": 1704707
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
     "Math",
     "matematika.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Inverted index",
     "invertovani-indeks.html"
    ],
    [
     "Reservoir sampling",
     "rezervoarsko-uzorkovanje.html"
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
     "entry",
     "entry.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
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
