// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "back_links": "use std::collections::HashMap;\nuse std::collections::hash_map::{Entry, RandomState};\nuse std::hash::BuildHasher;\n\npub struct RandomizedCollection {\n    // Broj, i redni broj njegovog mesta u spisku places[broj].\n    values: Vec<(i32, usize)>,\n    // Za svaki broj sva njegova mesta u nizu, bilo kojim redom.\n    places: HashMap<i32, Vec<usize>>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedCollection {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedCollection {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: Vec::new(),\n            places: HashMap::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        let spots = self.places.entry(val).or_default();\n        // Oba upisa idu na kraj, i svaki pamti gde je onaj drugi.\n        spots.push(self.values.len());\n        self.values.push((val, spots.len() - 1));\n        spots.len() == 1\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        let Entry::Occupied(mut spots) = self.places.entry(val) else {\n            return false;\n        };\n        // Uzima se poslednje mesto sa spiska, pa u njemu nema rupe.\n        let hole = spots.get_mut().pop().expect(\"prazan se ne čuva\");\n        if spots.get().is_empty() {\n            spots.remove();\n        }\n        // Poslednji član prelazi u rupu, a niz se skrati za jedan.\n        self.values.swap_remove(hole);\n        // Ako je rupa bila baš na kraju, niko se nije premestio.\n        if let Some(&(moved, slot)) = self.values.get(hole) {\n            // Premešteni sam kaže koji red spiska treba ispraviti.\n            let spots = self.places.get_mut(&moved).expect(\"još je u nizu\");\n            spots[slot] = hole;\n        }\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k].0\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "counts": "use std::collections::HashMap;\nuse std::collections::hash_map::{Entry, RandomState};\nuse std::hash::BuildHasher;\n\npub struct RandomizedCollection {\n    // Broj i koliko ga puta ima; nula se ne čuva.\n    count: HashMap<i32, usize>,\n    // Koliko je članova ukupno, sa ponavljanjem.\n    total: usize,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedCollection {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedCollection {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            count: HashMap::new(),\n            total: 0,\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        let times = self.count.entry(val).or_default();\n        *times += 1;\n        self.total += 1;\n        *times == 1\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        let Entry::Occupied(mut times) = self.count.entry(val) else {\n            return false;\n        };\n        *times.get_mut() -= 1;\n        // Broj kog više nema ne sme da ostane u mapi.\n        if *times.get() == 0 {\n            times.remove();\n        }\n        self.total -= 1;\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let mut k = self.below(self.total);\n        // Svaki broj pokriva onoliko vrednosti k koliko ga puta ima.\n        for (&val, &times) in &self.count {\n            if k < times {\n                return val;\n            }\n            k -= times;\n        }\n        unreachable!(\"zbir svih ponavljanja je total\")\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "list_only": "use std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct RandomizedCollection {\n    // Svi članovi, i ponovljeni, jedan do drugog, bilo kojim redom.\n    values: Vec<i32>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedCollection {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedCollection {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: Vec::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        // Dodaje se uvek; prolaz služi samo za odgovor.\n        let first = !self.values.contains(&val);\n        self.values.push(val);\n        first\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        let Some(hole) = self.values.iter().position(|&x| x == val) else {\n            return false;\n        };\n        // Izlazi samo jedan primerak, a na njegovo mesto ide poslednji.\n        self.values.swap_remove(hole);\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "sets_of_places": "use std::collections::hash_map::RandomState;\nuse std::collections::{HashMap, HashSet};\nuse std::hash::BuildHasher;\n\npub struct RandomizedCollection {\n    // Svi članovi, i ponovljeni, jedan do drugog, bilo kojim redom.\n    values: Vec<i32>,\n    // Za svaki broj sva njegova mesta u nizu.\n    places: HashMap<i32, HashSet<usize>>,\n    // Stanje generatora slučajnih brojeva.\n    state: u64,\n}\n\nimpl Default for RandomizedCollection {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl RandomizedCollection {\n    pub fn new() -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(seed: u64) -> Self {\n        Self {\n            values: Vec::new(),\n            places: HashMap::new(),\n            state: seed,\n        }\n    }\n\n    pub fn insert(&mut self, val: i32) -> bool {\n        let spots = self.places.entry(val).or_default();\n        // Novi ide na kraj, a to mesto je sadašnja dužina niza.\n        spots.insert(self.values.len());\n        self.values.push(val);\n        spots.len() == 1\n    }\n\n    pub fn remove(&mut self, val: i32) -> bool {\n        let Some(spots) = self.places.get_mut(&val) else {\n            return false;\n        };\n        // Svejedno je koje mesto; skup ume da da samo „neko“.\n        let hole = *spots.iter().next().expect(\"prazan skup se ne čuva\");\n        spots.remove(&hole);\n        if spots.is_empty() {\n            self.places.remove(&val);\n        }\n        // Poslednji prelazi u rupu, a niz se skrati za jedan.\n        self.values.swap_remove(hole);\n        // Ako je rupa bila baš na kraju, niko se nije premestio.\n        if let Some(moved) = self.values.get(hole) {\n            let spots = self.places.get_mut(moved).expect(\"još je u nizu\");\n            // Staro mesto premeštenog je sadašnja dužina niza.\n            spots.remove(&self.values.len());\n            spots.insert(hole);\n        }\n        true\n    }\n\n    pub fn get_random(&mut self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&mut self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);\n            let mut z = self.state;\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "distinct": [
   {
    "n": 10,
    "list_only": 8.8,
    "counts": 36.6,
    "sets_of_places": 82.1,
    "back_links": 35.7,
    "quick_hash": 20.8
   },
   {
    "n": 100,
    "list_only": 18.1,
    "counts": 64.3,
    "sets_of_places": 90.1,
    "back_links": 44.6,
    "quick_hash": 22.3
   },
   {
    "n": 1000,
    "list_only": 129.2,
    "counts": 336.8,
    "sets_of_places": 88.7,
    "back_links": 40.5,
    "quick_hash": 28.1
   },
   {
    "n": 10000,
    "list_only": 1212.4,
    "counts": 3211.3,
    "sets_of_places": 107.4,
    "back_links": 47.7,
    "quick_hash": 30.4
   },
   {
    "n": 100000,
    "list_only": 13296.1,
    "counts": 30760,
    "sets_of_places": 162.2,
    "back_links": 85,
    "quick_hash": 73.1
   }
  ],
  "repeated": [
   {
    "n": 10,
    "list_only": 9.6,
    "counts": 23.6,
    "sets_of_places": 67.7,
    "back_links": 32.3,
    "quick_hash": 17.3
   },
   {
    "n": 100,
    "list_only": 9.5,
    "counts": 22.2,
    "sets_of_places": 63.9,
    "back_links": 25.5,
    "quick_hash": 10.9
   },
   {
    "n": 1000,
    "list_only": 12,
    "counts": 22.6,
    "sets_of_places": 70.8,
    "back_links": 26.2,
    "quick_hash": 10.3
   },
   {
    "n": 10000,
    "list_only": 15.3,
    "counts": 22.6,
    "sets_of_places": 86.5,
    "back_links": 27.2,
    "quick_hash": 11.9
   },
   {
    "n": 100000,
    "list_only": 18.2,
    "counts": 21.7,
    "sets_of_places": 135.3,
    "back_links": 28.8,
    "quick_hash": 12.4
   }
  ],
  "drain": [
   {
    "n": 10,
    "list_only": 15.2,
    "counts": 24.7,
    "sets_of_places": 106.4,
    "back_links": 53.7,
    "quick_hash": 47.6
   },
   {
    "n": 100,
    "list_only": 13.3,
    "counts": 26.7,
    "sets_of_places": 110.3,
    "back_links": 48,
    "quick_hash": 21.7
   },
   {
    "n": 1000,
    "list_only": 66.6,
    "counts": 22.5,
    "sets_of_places": 134.7,
    "back_links": 34.5,
    "quick_hash": 21.4
   },
   {
    "n": 10000,
    "list_only": 584.5,
    "counts": 27.1,
    "sets_of_places": 151.4,
    "back_links": 40.3,
    "quick_hash": 15.9
   },
   {
    "n": 100000,
    "list_only": 6115.6,
    "counts": 24.3,
    "sets_of_places": 495.8,
    "back_links": 39.3,
    "quick_hash": 19.8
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
     "Counting",
     "prebrojavanje.html"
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
     "get",
     "get.html"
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
     "or_default",
     "or-default.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
