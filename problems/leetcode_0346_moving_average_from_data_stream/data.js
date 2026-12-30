// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "prefix_sums": "pub struct MovingAverage {\n    // Širina prozora, k.\n    size: usize,\n    // sums[i] je zbir prvih i brojeva; sums[0] je zbir ničega.\n    sums: Vec<i64>,\n}\n\nimpl MovingAverage {\n    pub fn new(size: i32) -> Self {\n        MovingAverage {\n            size: size as usize,\n            // Nula na početku, da i prvi prozor ima šta da oduzme.\n            sums: vec![0],\n        }\n    }\n\n    pub fn next(&mut self, val: i32) -> f64 {\n        // Koliko je brojeva stiglo pre ovog.\n        let before = self.sums.len() - 1;\n        let total = self.sums[before] + i64::from(val);\n        self.sums.push(total);\n        // Prozor čine brojevi od start do kraja.\n        let start = (before + 1).saturating_sub(self.size);\n        let count = before + 1 - start;\n        (total - self.sums[start]) as f64 / count as f64\n    }\n}\n",
  "queue": "use std::collections::VecDeque;\n\npub struct MovingAverage {\n    // Širina prozora, k.\n    size: usize,\n    // Samo brojevi koji su trenutno u prozoru, najstariji napred.\n    window: VecDeque<i32>,\n    // Njihov zbir. Ceo broj, pa se ništa ne zaokružuje.\n    sum: i64,\n}\n\nimpl MovingAverage {\n    pub fn new(size: i32) -> Self {\n        let size = size as usize;\n        MovingAverage {\n            size,\n            window: VecDeque::with_capacity(size),\n            sum: 0,\n        }\n    }\n\n    pub fn next(&mut self, val: i32) -> f64 {\n        // Pun prozor prvo oslobodi mesto, pa red nikad ne pređe širinu.\n        if self.window.len() == self.size {\n            let oldest = self.window.pop_front().expect(\"size je bar 1\");\n            self.sum -= i64::from(oldest);\n        }\n        self.window.push_back(val);\n        self.sum += i64::from(val);\n        self.sum as f64 / self.window.len() as f64\n    }\n}\n",
  "ring_buffer": "pub struct MovingAverage {\n    // Tačno k mesta. Nule su na mestima na koja još ništa nije stiglo.\n    slots: Vec<i32>,\n    // Gde ide sledeći broj. U punom prozoru tu stoji najstariji.\n    at: usize,\n    // Koliko je brojeva u prozoru; raste do k, pa tu ostaje.\n    count: usize,\n    // Zbir svih mesta. Ceo broj, pa se ništa ne zaokružuje.\n    sum: i64,\n}\n\nimpl MovingAverage {\n    pub fn new(size: i32) -> Self {\n        MovingAverage {\n            slots: vec![0; size as usize],\n            at: 0,\n            count: 0,\n            sum: 0,\n        }\n    }\n\n    pub fn next(&mut self, val: i32) -> f64 {\n        // Upiši nov broj i uzmi ono što je tu stajalo. Dok prozor nije\n        // pun, to je nula, pa oduzimanje ništa ne menja.\n        let old = std::mem::replace(&mut self.slots[self.at], val);\n        self.sum += i64::from(val) - i64::from(old);\n        // Posle poslednjeg mesta dolazi nulto.\n        self.at += 1;\n        if self.at == self.slots.len() {\n            self.at = 0;\n        }\n        // Dok prozor nije pun, deli se onim koliko brojeva ima.\n        self.count = (self.count + 1).min(self.slots.len());\n        self.sum as f64 / self.count as f64\n    }\n}\n",
  "sum_again": "pub struct MovingAverage {\n    // Širina prozora, k.\n    size: usize,\n    // Svi brojevi od početka toka, pa i oni koji više nikad neće trebati.\n    values: Vec<i32>,\n}\n\nimpl MovingAverage {\n    pub fn new(size: i32) -> Self {\n        MovingAverage {\n            size: size as usize,\n            values: Vec::new(),\n        }\n    }\n\n    pub fn next(&mut self, val: i32) -> f64 {\n        self.values.push(val);\n        // Dok brojeva nema dovoljno, razlika bi bila negativna. Tada\n        // prozor počinje od nule i obuhvata sve što je stiglo.\n        let start = self.values.len().saturating_sub(self.size);\n        let window = &self.values[start..];\n        let sum: i64 = window.iter().map(|&x| i64::from(x)).sum();\n        // Deli se onim koliko brojeva stvarno ima, a ne širinom.\n        sum as f64 / window.len() as f64\n    }\n}\n"
 },
 "bench": {
  "full": [
   {
    "n": 1,
    "sum_again": 4.82,
    "prefix_sums": 6.45,
    "queue": 7.91,
    "ring_buffer": 4.25
   },
   {
    "n": 3,
    "sum_again": 7.1,
    "prefix_sums": 8.11,
    "queue": 7.96,
    "ring_buffer": 8.04
   },
   {
    "n": 10,
    "sum_again": 9.34,
    "prefix_sums": 8.11,
    "queue": 8.25,
    "ring_buffer": 7.9
   },
   {
    "n": 30,
    "sum_again": 15.91,
    "prefix_sums": 8.31,
    "queue": 8.11,
    "ring_buffer": 7.85
   },
   {
    "n": 100,
    "sum_again": 36.63,
    "prefix_sums": 8.17,
    "queue": 7.97,
    "ring_buffer": 7.87
   },
   {
    "n": 300,
    "sum_again": 99.13,
    "prefix_sums": 8.33,
    "queue": 8.48,
    "ring_buffer": 7.89
   },
   {
    "n": 1000,
    "sum_again": 284.13,
    "prefix_sums": 8.2,
    "queue": 8.22,
    "ring_buffer": 7.9
   }
  ],
  "start": [
   {
    "n": 1,
    "sum_again": 35.8,
    "prefix_sums": 82.22,
    "queue": 29.64,
    "ring_buffer": 39.61
   },
   {
    "n": 3,
    "sum_again": 15.51,
    "prefix_sums": 32.19,
    "queue": 13.34,
    "ring_buffer": 16.29
   },
   {
    "n": 10,
    "sum_again": 20.87,
    "prefix_sums": 29.56,
    "queue": 8.85,
    "ring_buffer": 9.66
   },
   {
    "n": 30,
    "sum_again": 20.2,
    "prefix_sums": 16.32,
    "queue": 9.43,
    "ring_buffer": 8.56
   },
   {
    "n": 100,
    "sum_again": 25.22,
    "prefix_sums": 11.58,
    "queue": 8.07,
    "ring_buffer": 8.14
   },
   {
    "n": 300,
    "sum_again": 56.87,
    "prefix_sums": 9.17,
    "queue": 8.38,
    "ring_buffer": 8.08
   },
   {
    "n": 1000,
    "sum_again": 154.08,
    "prefix_sums": 8.78,
    "queue": 8.02,
    "ring_buffer": 7.98
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Queue",
     "red.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Ring buffer",
     "kruzni-bafer.html"
    ],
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
     "f64",
     "f64.html"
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
     "mem::replace",
     "mem-replace.html"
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
