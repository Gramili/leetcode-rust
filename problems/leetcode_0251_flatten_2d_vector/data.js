// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flat_copy": "pub struct Vector2D {\n    // Svi brojevi, jedan za drugim. Granica između redova više nema.\n    values: Vec<i32>,\n    // Mesto prvog koji još nije vraćen.\n    next: usize,\n}\n\nimpl Vector2D {\n    pub fn new(vec: Vec<Vec<i32>>) -> Self {\n        // Nadoveže sve redove. Prazan red ne doda ništa, pa nestane sam.\n        let values = vec.concat();\n        Vector2D { values, next: 0 }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.values[self.next];\n        self.next += 1;\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.next < self.values.len()\n    }\n}\n",
  "flatten": "use std::iter::Flatten;\nuse std::vec::IntoIter;\n\npub struct Vector2D {\n    // Svi brojevi posle pripremljenog, red po red, bez praznih redova.\n    rest: Flatten<IntoIter<Vec<i32>>>,\n    // Sledeći broj, već izvađen. None znači da je kraj.\n    upcoming: Option<i32>,\n}\n\nimpl Vector2D {\n    pub fn new(vec: Vec<Vec<i32>>) -> Self {\n        // into_iter preuzima redove; ništa se ne kopira.\n        let mut rest = vec.into_iter().flatten();\n        // Bez ovoga has_next ne bi imao u šta da pogleda.\n        let upcoming = rest.next();\n        Vector2D { rest, upcoming }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.upcoming.expect(\"next samo kad ima još\");\n        // Na mesto vraćenog odmah dolazi sledeći, ili None.\n        self.upcoming = self.rest.next();\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.upcoming.is_some()\n    }\n}\n",
  "two_indexes": "pub struct Vector2D {\n    rows: Vec<Vec<i32>>,\n    // Sledeći broj je rows[row][col], ili je row iza poslednjeg reda.\n    row: usize,\n    col: usize,\n}\n\nimpl Vector2D {\n    pub fn new(vec: Vec<Vec<i32>>) -> Self {\n        let mut vector = Vector2D {\n            rows: vec,\n            row: 0,\n            col: 0,\n        };\n        // I prvi red sme da bude prazan.\n        vector.skip_finished();\n        vector\n    }\n\n    /// Dok je trenutni red pročitan do kraja, pređi na početak sledećeg.\n    fn skip_finished(&mut self) {\n        // Petlja, a ne jedan if: praznih redova može da bude više zaredom.\n        while let Some(row) = self.rows.get(self.row) {\n            if self.col < row.len() {\n                return;\n            }\n            self.row += 1;\n            self.col = 0;\n        }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.rows[self.row][self.col];\n        self.col += 1;\n        // Mesto se popravlja odmah, da has_next ne bi morao da traži.\n        self.skip_finished();\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.row < self.rows.len()\n    }\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 10,
    "flat_copy": 87.7,
    "two_indexes": 62.5,
    "flatten": 83,
    "by_hand": 63.5
   },
   {
    "n": 100,
    "flat_copy": 330.8,
    "two_indexes": 294.1,
    "flatten": 408,
    "by_hand": 345.4
   },
   {
    "n": 1000,
    "flat_copy": 2801.3,
    "two_indexes": 2573.1,
    "flatten": 3619.4,
    "by_hand": 3056
   },
   {
    "n": 10000,
    "flat_copy": 26981.5,
    "two_indexes": 25317.6,
    "flatten": 35513.5,
    "by_hand": 30208
   },
   {
    "n": 100000,
    "flat_copy": 481182.9,
    "two_indexes": 251804.8,
    "flatten": 352303.1,
    "by_hand": 300188.1
   }
  ],
  "short": [
   {
    "n": 10,
    "flat_copy": 206.2,
    "two_indexes": 170.8,
    "flatten": 186.7,
    "by_hand": 166.3
   },
   {
    "n": 100,
    "flat_copy": 1478,
    "two_indexes": 1400.1,
    "flatten": 1419.7,
    "by_hand": 1330
   },
   {
    "n": 1000,
    "flat_copy": 17948.3,
    "two_indexes": 13787.6,
    "flatten": 14751.9,
    "by_hand": 11347.3
   },
   {
    "n": 10000,
    "flat_copy": 150679.9,
    "two_indexes": 143616.9,
    "flatten": 148419.5,
    "by_hand": 140695.4
   },
   {
    "n": 100000,
    "flat_copy": 1650781.3,
    "two_indexes": 1461217.7,
    "flatten": 1516156.7,
    "by_hand": 1576729.7
   }
  ],
  "first": [
   {
    "n": 10,
    "flat_copy": 76.1,
    "two_indexes": 41.3,
    "flatten": 63.7,
    "by_hand": 43
   },
   {
    "n": 100,
    "flat_copy": 90.3,
    "two_indexes": 53.6,
    "flatten": 64.8,
    "by_hand": 52.2
   },
   {
    "n": 1000,
    "flat_copy": 501.8,
    "two_indexes": 177,
    "flatten": 200.7,
    "by_hand": 182.2
   },
   {
    "n": 10000,
    "flat_copy": 4242.2,
    "two_indexes": 1407.9,
    "flatten": 1270.5,
    "by_hand": 1272.2
   },
   {
    "n": 100000,
    "flat_copy": 46495.3,
    "two_indexes": 11838.9,
    "flatten": 11244.1,
    "by_hand": 11512.2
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "flat_map",
     "flat-map.html"
    ],
    [
     "get",
     "get.html"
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
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
