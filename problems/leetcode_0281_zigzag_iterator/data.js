// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_first": "pub struct ZigzagIterator {\n    // Svi brojevi, već u traženom redosledu.\n    values: Vec<i32>,\n    // Mesto prvog koji još nije vraćen.\n    next: usize,\n}\n\nimpl ZigzagIterator {\n    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {\n        Self::from_lists(vec![v1, v2])\n    }\n\n    /// Dodatno pitanje: bilo koliko nizova.\n    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {\n        let rounds = lists.iter().map(Vec::len).max().unwrap_or(0);\n        let total = lists.iter().map(Vec::len).sum();\n        let mut values = Vec::with_capacity(total);\n        // Jedan krug uzima iz svakog niza broj sa istog mesta.\n        for round in 0..rounds {\n            for list in &lists {\n                // Kraći niz na tom mestu nema ništa, i samo se preskoči.\n                values.extend(list.get(round));\n            }\n        }\n        ZigzagIterator { values, next: 0 }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.values[self.next];\n        self.next += 1;\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.next < self.values.len()\n    }\n}\n",
  "cursor": "pub struct ZigzagIterator {\n    lists: Vec<Vec<i32>>,\n    // Sledeći broj je lists[turn][round], dok god left nije nula.\n    turn: usize,\n    round: usize,\n    // Koliko brojeva još nije vraćeno.\n    left: usize,\n}\n\nimpl ZigzagIterator {\n    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {\n        Self::from_lists(vec![v1, v2])\n    }\n\n    /// Dodatno pitanje: bilo koliko nizova.\n    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {\n        let left = lists.iter().map(Vec::len).sum();\n        let mut iterator = ZigzagIterator {\n            lists,\n            turn: 0,\n            round: 0,\n            left,\n        };\n        // I prvi niz sme da bude prazan.\n        iterator.skip_finished();\n        iterator\n    }\n\n    /// Red prelazi na sledeći niz, a posle poslednjeg počinje nov krug.\n    fn pass_turn(&mut self) {\n        self.turn += 1;\n        if self.turn == self.lists.len() {\n            self.turn = 0;\n            self.round += 1;\n        }\n    }\n\n    /// Dok niz na redu nema broj za ovaj krug, red ide dalje.\n    fn skip_finished(&mut self) {\n        // Bez brojača left bi se posle poslednjeg broja vrtelo zauvek.\n        while self.left > 0 && self.round >= self.lists[self.turn].len() {\n            self.pass_turn();\n        }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.lists[self.turn][self.round];\n        self.left -= 1;\n        self.pass_turn();\n        self.skip_finished();\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.left > 0\n    }\n}\n",
  "queue": "use std::collections::VecDeque;\nuse std::vec::IntoIter;\n\npub struct ZigzagIterator {\n    // Ostaci nizova, redom kojim dolaze na red. Nijedan nije prazan.\n    waiting: VecDeque<IntoIter<i32>>,\n}\n\nimpl ZigzagIterator {\n    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {\n        Self::from_lists(vec![v1, v2])\n    }\n\n    /// Dodatno pitanje: bilo koliko nizova.\n    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {\n        let waiting = lists\n            .into_iter()\n            .map(Vec::into_iter)\n            // Prazan niz ne sme ni da uđe u red.\n            .filter(|list| list.len() > 0)\n            .collect();\n        ZigzagIterator { waiting }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let mut list = self.waiting.pop_front().expect(\"ima još brojeva\");\n        let value = list.next().expect(\"u redu nema praznih\");\n        // Potrošen niz se ne vraća u red, pa ga niko više ne sreće.\n        if list.len() > 0 {\n            self.waiting.push_back(list);\n        }\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        !self.waiting.is_empty()\n    }\n}\n",
  "rounds": "use std::vec::IntoIter;\n\npub struct ZigzagIterator {\n    // Ostaci nizova. Od mesta turn do kraja nijedan nije prazan.\n    lists: Vec<IntoIter<i32>>,\n    // Ko je na redu u ovom krugu.\n    turn: usize,\n    // Da li se u ovom krugu neki niz potrošio.\n    spent: bool,\n}\n\nimpl ZigzagIterator {\n    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {\n        Self::from_lists(vec![v1, v2])\n    }\n\n    /// Dodatno pitanje: bilo koliko nizova.\n    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {\n        let lists = lists.into_iter().map(Vec::into_iter);\n        let mut iterator = ZigzagIterator {\n            lists: lists.collect(),\n            turn: 0,\n            spent: false,\n        };\n        // Prazan niz ne sme ni da uđe u prvi krug.\n        iterator.drop_spent();\n        iterator\n    }\n\n    /// Ostaju samo nizovi koji još imaju šta da daju, istim redom.\n    fn drop_spent(&mut self) {\n        self.lists.retain(|list| list.len() > 0);\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let list = &mut self.lists[self.turn];\n        let value = list.next().expect(\"next samo kad ima još\");\n        if list.len() == 0 {\n            // Još se ne izbacuje: ostali bi morali da se pomeraju.\n            self.spent = true;\n        }\n        self.turn += 1;\n        if self.turn == self.lists.len() {\n            // Kraj kruga. Čisti se samo ako ima šta.\n            if self.spent {\n                self.drop_spent();\n                self.spent = false;\n            }\n            self.turn = 0;\n        }\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        !self.lists.is_empty()\n    }\n}\n"
 },
 "bench": {
  "two": [
   {
    "n": 10,
    "all_first": 127.1,
    "cursor": 98.3,
    "queue": 122.5,
    "rounds": 127.8,
    "ring_vec": 96.1,
    "swap_two": 76.8
   },
   {
    "n": 100,
    "all_first": 594.6,
    "cursor": 547.8,
    "queue": 672.4,
    "rounds": 432.9,
    "ring_vec": 324.1,
    "swap_two": 492.4
   },
   {
    "n": 1000,
    "all_first": 5730.7,
    "cursor": 3737,
    "queue": 7072,
    "rounds": 3400.1,
    "ring_vec": 2592,
    "swap_two": 3473.4
   },
   {
    "n": 10000,
    "all_first": 51500.2,
    "cursor": 36701.1,
    "queue": 53984.7,
    "rounds": 32062.8,
    "ring_vec": 22626.4,
    "swap_two": 33780.6
   }
  ],
  "many": [
   {
    "n": 10,
    "all_first": 140.3,
    "cursor": 114.3,
    "queue": 161.1,
    "rounds": 156.6,
    "ring_vec": 135.5
   },
   {
    "n": 100,
    "all_first": 841.5,
    "cursor": 749.5,
    "queue": 987.5,
    "rounds": 756.7,
    "ring_vec": 726.4
   },
   {
    "n": 1000,
    "all_first": 6750.9,
    "cursor": 6213.7,
    "queue": 8665.2,
    "rounds": 5864.7,
    "ring_vec": 5174.2
   },
   {
    "n": 10000,
    "all_first": 51524.6,
    "cursor": 50972.9,
    "queue": 65238.2,
    "rounds": 37753.1,
    "ring_vec": 30292.9
   }
  ],
  "one_long": [
   {
    "n": 10,
    "all_first": 203.9,
    "cursor": 167.5,
    "queue": 263.8,
    "rounds": 186.9,
    "ring_vec": 257.9
   },
   {
    "n": 100,
    "all_first": 4883.5,
    "cursor": 5792.9,
    "queue": 1963.7,
    "rounds": 1663.2,
    "ring_vec": 2800.4
   },
   {
    "n": 1000,
    "all_first": 293384.7,
    "cursor": 476259.4,
    "queue": 16182.6,
    "rounds": 14541.4,
    "ring_vec": 85319.5
   },
   {
    "n": 10000,
    "all_first": 27003330.6,
    "cursor": 46677511.6,
    "queue": 182296.4,
    "rounds": 158178.1,
    "ring_vec": 11350386.4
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
     "Interleaving",
     "preplitanje.html"
    ],
    [
     "Queue",
     "red.html"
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
     "Round robin",
     "kruzni-raspored.html"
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
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "retain",
     "retain.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
