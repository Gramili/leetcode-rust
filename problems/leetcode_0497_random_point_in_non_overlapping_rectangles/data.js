// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "alias": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\nstruct Column {\n    // Donji deo stupca, visine own, pripada pravougaoniku stupca.\n    own: u64,\n    // Ostatak pripada drugom, i to njegovim delićima počev od from.\n    other: usize,\n    from: u64,\n}\n\npub struct Solution {\n    rects: Vec<Vec<i32>>,\n    columns: Vec<Column>,\n    // Visina svakog stupca: broj svih tačaka.\n    height: u64,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(rects: Vec<Vec<i32>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(rects, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {\n        let n = rects.len() as u64;\n        // Svaka tačka se računa kao n delića. Tada ih je ukupno\n        // n * height, tačno za n stubaca, i ništa se ne zaokružuje.\n        let mut left: Vec<u64> = rects.iter().map(|r| n * points_in(r)).collect();\n        let height = left.iter().sum::<u64>() / n;\n        // Na početku je svaki stubac ceo svoj.\n        let mut columns: Vec<Column> = (0..rects.len())\n            .map(|i| Column {\n                own: height,\n                other: i,\n                from: 0,\n            })\n            .collect();\n\n        // Oni kojima delića fali za pun stubac, i oni kojima ne fali.\n        let (mut small, mut large): (Vec<usize>, Vec<usize>) =\n            (0..rects.len()).partition(|&i| left[i] < height);\n        while let Some(i) = small.pop() {\n            // Prosek je baš height: dok nekom fali, neko ima dovoljno.\n            let rich = *large.last().expect(\"neko ima bar prosek\");\n            left[rich] -= height - left[i];\n            columns[i] = Column {\n                own: left[i],\n                other: rich,\n                from: left[rich],\n            };\n            // Ko je dao previše, sada je i sam među onima kojima fali.\n            if left[rich] < height {\n                large.pop();\n                small.push(rich);\n            }\n        }\n        Self {\n            rects,\n            columns,\n            height,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self) -> Vec<i32> {\n        let (column, level) = self.column_and_level();\n        self.point(column, level)\n    }\n\n    /// Tačka kojoj pripada delić na visini level u zadatom stupcu.\n    pub fn point(&self, column: usize, level: u64) -> Vec<i32> {\n        let part = &self.columns[column];\n        let (rect, part) = if level < part.own {\n            (column, level)\n        } else {\n            (part.other, level - part.own + part.from)\n        };\n        // Svakih n uzastopnih delića je jedna tačka.\n        point_at(&self.rects[rect], part / self.columns.len() as u64)\n    }\n\n    /// Slučajan delić, svaki sa istom šansom, iz jednog slučajnog broja.\n    fn column_and_level(&self) -> (usize, u64) {\n        let n = self.columns.len() as u64;\n        let all = n * self.height;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // z je razlomak od 0 do 1, u delovima od 2^64. Puta n: ceo deo\n            // je stupac, a ostatak je opet razlomak, za visinu.\n            let wide = z as u128 * n as u128;\n            let column = (wide >> 64) as usize;\n            let wide = wide as u64 as u128 * self.height as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli baca se ponovo.\n            if low >= all || low >= all.wrapping_neg() % all {\n                return (column, (wide >> 64) as u64);\n            }\n        }\n    }\n}\n\n/// Broj celih tačaka, sa sve četiri ivice; zato + 1 u oba pravca.\nfn points_in(rect: &[i32]) -> u64 {\n    let [a, b, x, y] = rect[..] else {\n        unreachable!(\"svaki pravougaonik ima četiri broja\")\n    };\n    (x - a + 1) as u64 * (y - b + 1) as u64\n}\n\n/// Tačka sa rednim brojem index: red po red, od donjeg levog ugla.\nfn point_at(rect: &[i32], index: u64) -> Vec<i32> {\n    let width = rect[2] - rect[0] + 1;\n    let index = index as i32;\n    vec![rect[0] + index % width, rect[1] + index / width]\n}\n",
  "all_points": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Sve cele tačke svih pravougaonika, jedna za drugom.\n    points: Vec<[i32; 2]>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(rects: Vec<Vec<i32>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(rects, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {\n        let mut points = Vec::new();\n        for rect in rects {\n            // Obe ivice pripadaju pravougaoniku, pa ide ..=\n            for y in rect[1]..=rect[3] {\n                points.extend((rect[0]..=rect[2]).map(|x| [x, y]));\n            }\n        }\n        Self {\n            points,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self) -> Vec<i32> {\n        self.point(self.below(self.points.len() as u64)).to_vec()\n    }\n\n    /// Tačka sa zadatim rednim brojem.\n    pub fn point(&self, ticket: u64) -> [i32; 2] {\n        self.points[ticket as usize]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: u64) -> u64 {\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as u64;\n            }\n        }\n    }\n}\n",
  "prefix_sums": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    rects: Vec<Vec<i32>>,\n    // Koliko je tačaka u svim pravougaonicima ispred ovog.\n    before: Vec<u64>,\n    total: u64,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(rects: Vec<Vec<i32>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(rects, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {\n        let mut before = Vec::with_capacity(rects.len());\n        let mut total = 0;\n        for rect in &rects {\n            before.push(total);\n            total += points_in(rect);\n        }\n        Self {\n            rects,\n            before,\n            total,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self) -> Vec<i32> {\n        self.point(self.below(self.total))\n    }\n\n    /// Tačka sa zadatim rednim brojem među svim tačkama.\n    pub fn point(&self, ticket: u64) -> Vec<i32> {\n        // Poslednji pravougaonik koji ne počinje iza broja ticket.\n        // Prvi počinje od nule, pa bar jedan uvek postoji.\n        let i = self.before.partition_point(|&b| b <= ticket) - 1;\n        // Ono što preostane je redni broj unutar pravougaonika.\n        point_at(&self.rects[i], ticket - self.before[i])\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: u64) -> u64 {\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as u64;\n            }\n        }\n    }\n}\n\n/// Broj celih tačaka, sa sve četiri ivice; zato + 1 u oba pravca.\nfn points_in(rect: &[i32]) -> u64 {\n    let [a, b, x, y] = rect[..] else {\n        unreachable!(\"svaki pravougaonik ima četiri broja\")\n    };\n    (x - a + 1) as u64 * (y - b + 1) as u64\n}\n\n/// Tačka sa rednim brojem index: red po red, od donjeg levog ugla.\nfn point_at(rect: &[i32], index: u64) -> Vec<i32> {\n    let width = rect[2] - rect[0] + 1;\n    let index = index as i32;\n    vec![rect[0] + index % width, rect[1] + index / width]\n}\n",
  "reservoir": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    rects: Vec<Vec<i32>>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(rects: Vec<Vec<i32>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(rects, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {\n        Self {\n            rects,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn pick(&self) -> Vec<i32> {\n        self.pick_with(|n| self.below(n))\n    }\n\n    /// `draw(n)` daje slučajan broj od 0 do n - 1.\n    pub fn pick_with(&self, mut draw: impl FnMut(u64) -> u64) -> Vec<i32> {\n        let mut seen = 0;\n        let mut kept = (0, 0);\n        for (i, rect) in self.rects.iter().enumerate() {\n            let points = points_in(rect);\n            seen += points;\n            // Šansa da padne manje od points je points / seen.\n            let ticket = draw(seen);\n            if ticket < points {\n                // Kad je već manji, ravnomeran je i među tačkama\n                // ovog pravougaonika, pa bira i samu tačku.\n                kept = (i, ticket);\n            }\n        }\n        point_at(&self.rects[kept.0], kept.1)\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: u64) -> u64 {\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as u64;\n            }\n        }\n    }\n}\n\n/// Broj celih tačaka, sa sve četiri ivice; zato + 1 u oba pravca.\nfn points_in(rect: &[i32]) -> u64 {\n    let [a, b, x, y] = rect[..] else {\n        unreachable!(\"svaki pravougaonik ima četiri broja\")\n    };\n    (x - a + 1) as u64 * (y - b + 1) as u64\n}\n\n/// Tačka sa rednim brojem index: red po red, od donjeg levog ugla.\nfn point_at(rect: &[i32], index: u64) -> Vec<i32> {\n    let width = rect[2] - rect[0] + 1;\n    let index = index as i32;\n    vec![rect[0] + index % width, rect[1] + index / width]\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 1,
    "all_points": 30.8,
    "reservoir": 43.2,
    "prefix_sums": 37.1,
    "alias": 40.7,
    "scan": 33.7
   },
   {
    "n": 10,
    "all_points": 38.6,
    "reservoir": 104,
    "prefix_sums": 53.4,
    "alias": 47.7,
    "scan": 47.2
   },
   {
    "n": 100,
    "all_points": 32.1,
    "reservoir": 717.2,
    "prefix_sums": 61,
    "alias": 50.6,
    "scan": 74.6
   },
   {
    "n": 1000,
    "all_points": 36.1,
    "reservoir": 6806.1,
    "prefix_sums": 76.7,
    "alias": 57,
    "scan": 391.3
   },
   {
    "n": 10000,
    "all_points": 101.3,
    "reservoir": 73158.6,
    "prefix_sums": 120.4,
    "alias": 75.8,
    "scan": 3261.4
   }
  ],
  "large": [
   {
    "n": 1,
    "all_points": 37,
    "reservoir": 40.8,
    "prefix_sums": 37.5,
    "alias": 41.6,
    "scan": 33.7
   },
   {
    "n": 10,
    "all_points": null,
    "reservoir": 110.3,
    "prefix_sums": 51.9,
    "alias": 48.9,
    "scan": 45.5
   },
   {
    "n": 100,
    "all_points": null,
    "reservoir": 738.6,
    "prefix_sums": 60.9,
    "alias": 51.2,
    "scan": 77
   },
   {
    "n": 1000,
    "all_points": null,
    "reservoir": 6901.6,
    "prefix_sums": 80.9,
    "alias": 57.5,
    "scan": 362.8
   },
   {
    "n": 10000,
    "all_points": null,
    "reservoir": 69082.9,
    "prefix_sums": 129.9,
    "alias": 87,
    "scan": 3248.7
   }
  ],
  "skewed": [
   {
    "n": 1,
    "all_points": 94.8,
    "reservoir": 39.9,
    "prefix_sums": 37.2,
    "alias": 41.8,
    "scan": 33.6
   },
   {
    "n": 10,
    "all_points": null,
    "reservoir": 107.6,
    "prefix_sums": 48.5,
    "alias": 48.5,
    "scan": 33.6
   },
   {
    "n": 100,
    "all_points": null,
    "reservoir": 746.8,
    "prefix_sums": 57.4,
    "alias": 47.2,
    "scan": 88.4
   },
   {
    "n": 1000,
    "all_points": null,
    "reservoir": 7956.9,
    "prefix_sums": 72.3,
    "alias": 44.6,
    "scan": 421.6
   },
   {
    "n": 10000,
    "all_points": null,
    "reservoir": 69769.4,
    "prefix_sums": 98.5,
    "alias": 71,
    "scan": 4208.3
   }
  ],
  "build": [
   {
    "n": 1,
    "all_points": 443818.3,
    "reservoir": 14,
    "prefix_sums": 38.9,
    "alias": 99.1,
    "scan": 36.3
   },
   {
    "n": 10,
    "all_points": null,
    "reservoir": 18.2,
    "prefix_sums": 69.4,
    "alias": 341.4,
    "scan": 64.8
   },
   {
    "n": 100,
    "all_points": null,
    "reservoir": 34.9,
    "prefix_sums": 372.4,
    "alias": 1754.6,
    "scan": 334.5
   },
   {
    "n": 1000,
    "all_points": null,
    "reservoir": 237,
    "prefix_sums": 3201.3,
    "alias": 15131.1,
    "scan": 3069.9
   },
   {
    "n": 10000,
    "all_points": null,
    "reservoir": 1230.5,
    "prefix_sums": 32053.3,
    "alias": 181890.6,
    "scan": 33271.2
   }
  ],
  "session": [
   {
    "n": 1,
    "all_points": 398905.2,
    "reservoir": 434511.1,
    "prefix_sums": 359369.9,
    "alias": 470557.7,
    "scan": 352223.4
   },
   {
    "n": 10,
    "all_points": null,
    "reservoir": 997948,
    "prefix_sums": 522305.8,
    "alias": 466616.9,
    "scan": 473051.7
   },
   {
    "n": 100,
    "all_points": null,
    "reservoir": 7149650,
    "prefix_sums": 597381.2,
    "alias": 472263.3,
    "scan": 764863.8
   },
   {
    "n": 1000,
    "all_points": null,
    "reservoir": 68945953,
    "prefix_sums": 743633.6,
    "alias": 531361.3,
    "scan": 3668373
   },
   {
    "n": 10000,
    "all_points": null,
    "reservoir": 692210366,
    "prefix_sums": 1127206,
    "alias": 875906,
    "scan": 32178558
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
     "Random numbers",
     "slucajni-brojevi.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Alias method",
     "alias-metod.html"
    ],
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Inverse transform sampling",
     "inverzna-raspodela.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Reservoir sampling",
     "rezervoarsko-uzorkovanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "extend",
     "extend.html"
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
     "partition",
     "partition.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "while let",
     "while-let.html"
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
