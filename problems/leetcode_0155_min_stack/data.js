// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "btree_counts": "use std::collections::BTreeMap;\n\npub struct MinStack {\n    values: Vec<i32>,\n    // Ista vrednost može biti na steku više puta, pa se broji.\n    counts: BTreeMap<i32, u32>,\n}\n\nimpl MinStack {\n    pub fn new() -> Self {\n        MinStack {\n            values: Vec::new(),\n            counts: BTreeMap::new(),\n        }\n    }\n\n    pub fn push(&mut self, val: i32) {\n        self.values.push(val);\n        *self.counts.entry(val).or_insert(0) += 1;\n    }\n\n    pub fn pop(&mut self) {\n        let Some(val) = self.values.pop() else {\n            return;\n        };\n        // Skinuta vrednost se oduzme; ključ nestaje tek sa\n        // poslednjim primerkom, inače bi min bio pogrešan.\n        let count = self.counts.get_mut(&val).unwrap();\n        *count -= 1;\n        if *count == 0 {\n            self.counts.remove(&val);\n        }\n    }\n\n    pub fn top(&self) -> i32 {\n        self.values[self.values.len() - 1]\n    }\n\n    pub fn get_min(&self) -> i32 {\n        // Ključevi su uređeni, pa je prvi ujedno najmanji.\n        *self.counts.first_key_value().unwrap().0\n    }\n}\n\nimpl Default for MinStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "min_diff": "pub struct MinStack {\n    // val - (najmanji pre ovog elementa), u i64: razlika dva\n    // i32 broja može biti skoro 2^32 i ne staje u i32.\n    diffs: Vec<i64>,\n    // Najmanji na celom steku; za prazan stek nebitan.\n    min: i64,\n}\n\nimpl MinStack {\n    pub fn new() -> Self {\n        MinStack {\n            diffs: Vec::new(),\n            min: 0,\n        }\n    }\n\n    pub fn push(&mut self, val: i32) {\n        let val = i64::from(val);\n        if self.diffs.is_empty() {\n            // Prvi element je sam svoj najmanji: razlika 0.\n            self.min = val;\n            self.diffs.push(0);\n            return;\n        }\n        self.diffs.push(val - self.min);\n        if val < self.min {\n            // Stari najmanji nije izgubljen: on je val - razlika.\n            self.min = val;\n        }\n    }\n\n    pub fn pop(&mut self) {\n        let Some(diff) = self.diffs.pop() else {\n            return;\n        };\n        if diff < 0 {\n            // Skida se baš najmanji, pa se vraća onaj pre njega:\n            // diff = val - stari, a val je trenutni min.\n            self.min -= diff;\n        }\n    }\n\n    pub fn top(&self) -> i32 {\n        let diff = self.diffs[self.diffs.len() - 1];\n        // Negativna razlika: vrh je sam najmanji. Inače je\n        // vrh najmanji uvećan za razliku.\n        let val = if diff < 0 { self.min } else { self.min + diff };\n        val as i32\n    }\n\n    pub fn get_min(&self) -> i32 {\n        self.min as i32\n    }\n}\n\nimpl Default for MinStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "pair_stack": "pub struct MinStack {\n    // Par (vrednost, najmanji od dna do nje, uključivo).\n    pairs: Vec<(i32, i32)>,\n}\n\nimpl MinStack {\n    pub fn new() -> Self {\n        MinStack { pairs: Vec::new() }\n    }\n\n    pub fn push(&mut self, val: i32) {\n        // Novi najmanji je manji od dva: val i dosadašnji\n        // najmanji, koji piše u paru na vrhu.\n        let min = match self.pairs.last() {\n            Some(&(_, below)) => below.min(val),\n            None => val,\n        };\n        self.pairs.push((val, min));\n    }\n\n    pub fn pop(&mut self) {\n        // Sa parom odlazi i njegov najmanji; onaj ispod\n        // važi za stek bez njega, pa se ništa ne računa.\n        self.pairs.pop();\n    }\n\n    pub fn top(&self) -> i32 {\n        self.pairs[self.pairs.len() - 1].0\n    }\n\n    pub fn get_min(&self) -> i32 {\n        self.pairs[self.pairs.len() - 1].1\n    }\n}\n\nimpl Default for MinStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "scan_min": "pub struct MinStack {\n    // Vrednosti od dna ka vrhu; vrh je poslednji element.\n    values: Vec<i32>,\n}\n\nimpl MinStack {\n    pub fn new() -> Self {\n        MinStack { values: Vec::new() }\n    }\n\n    pub fn push(&mut self, val: i32) {\n        self.values.push(val);\n    }\n\n    pub fn pop(&mut self) {\n        // Zadatak garantuje da stek nije prazan.\n        self.values.pop();\n    }\n\n    pub fn top(&self) -> i32 {\n        self.values[self.values.len() - 1]\n    }\n\n    pub fn get_min(&self) -> i32 {\n        // Pregleda se svaki element: posle pop se ne zna koji je\n        // sledeći najmanji, pa se ništa i ne pamti.\n        *self.values.iter().min().unwrap()\n    }\n}\n\nimpl Default for MinStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "scan_min": 32.5,
    "btree_counts": 39.7,
    "pair_stack": 30.5,
    "min_diff": 30
   },
   {
    "n": 30,
    "scan_min": 18.4,
    "btree_counts": 23.9,
    "pair_stack": 13.1,
    "min_diff": 13
   },
   {
    "n": 100,
    "scan_min": 24.1,
    "btree_counts": 20.3,
    "pair_stack": 6.1,
    "min_diff": 6.4
   },
   {
    "n": 300,
    "scan_min": 60.6,
    "btree_counts": 26.7,
    "pair_stack": 4.1,
    "min_diff": 4.1
   },
   {
    "n": 1000,
    "scan_min": 191.4,
    "btree_counts": 36.1,
    "pair_stack": 3.2,
    "min_diff": 3.3
   },
   {
    "n": 3000,
    "scan_min": 564.1,
    "btree_counts": 42,
    "pair_stack": 4.1,
    "min_diff": 4.2
   },
   {
    "n": 10000,
    "scan_min": 1867.2,
    "btree_counts": 47.6,
    "pair_stack": 4.4,
    "min_diff": 4.3
   },
   {
    "n": 30000,
    "scan_min": null,
    "btree_counts": 52.2,
    "pair_stack": 4.7,
    "min_diff": 4.7
   }
  ],
  "falling": [
   {
    "n": 10,
    "scan_min": 33.4,
    "btree_counts": 37.7,
    "pair_stack": 30.3,
    "min_diff": 30.2
   },
   {
    "n": 30,
    "scan_min": 18.2,
    "btree_counts": 22.7,
    "pair_stack": 13.2,
    "min_diff": 13.4
   },
   {
    "n": 100,
    "scan_min": 24.2,
    "btree_counts": 17.4,
    "pair_stack": 6.2,
    "min_diff": 6.1
   },
   {
    "n": 300,
    "scan_min": 60.9,
    "btree_counts": 16.6,
    "pair_stack": 4.2,
    "min_diff": 4.1
   },
   {
    "n": 1000,
    "scan_min": 191.8,
    "btree_counts": 16.7,
    "pair_stack": 3.2,
    "min_diff": 3.3
   },
   {
    "n": 3000,
    "scan_min": 566.3,
    "btree_counts": 16.8,
    "pair_stack": 3,
    "min_diff": 3.1
   },
   {
    "n": 10000,
    "scan_min": 1865.3,
    "btree_counts": 18.4,
    "pair_stack": 3,
    "min_diff": 3
   },
   {
    "n": 30000,
    "scan_min": null,
    "btree_counts": 18.2,
    "pair_stack": 3,
    "min_diff": 3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Stack",
     "stek.html"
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
     "Difference from minimum",
     "razlika-od-minimuma.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "i64::from",
     "i64-from.html"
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
     "push and pop",
     "push-i-pop.html"
    ]
   ]
  ]
 ]
};
