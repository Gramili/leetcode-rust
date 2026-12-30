// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_hits": "use std::collections::VecDeque;\n\n#[derive(Default)]\npub struct HitCounter {\n    // Sekunda svakog pogotka, najstariji napred. Vremena ne opadaju.\n    hits: VecDeque<i32>,\n}\n\nimpl HitCounter {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn hit(&mut self, timestamp: i32) {\n        self.hits.push_back(timestamp);\n    }\n\n    pub fn get_hits(&mut self, timestamp: i32) -> i32 {\n        // Ko je star tačno 300 sekundi, više se ne broji.\n        while self.hits.front().is_some_and(|t| timestamp - t >= 300) {\n            self.hits.pop_front();\n        }\n        // Sve što je ostalo je u prozoru, pa je odgovor dužina reda.\n        self.hits.len() as i32\n    }\n}\n",
  "ring_buffer": "pub struct HitCounter {\n    // Na mestu t % 300: poslednja sekunda koja je tu pisala, i njen broj.\n    slots: Vec<(i32, i32)>,\n}\n\nimpl HitCounter {\n    pub fn new() -> Self {\n        // Broj 0 znači prazno mesto, pa sekunda uz njega nije važna.\n        Self {\n            slots: vec![(0, 0); 300],\n        }\n    }\n\n    pub fn hit(&mut self, timestamp: i32) {\n        let slot = &mut self.slots[timestamp as usize % 300];\n        if slot.0 == timestamp {\n            slot.1 += 1;\n        } else {\n            // Tu je sekunda od pre 300, 600 ili više: ide preko nje.\n            *slot = (timestamp, 1);\n        }\n    }\n\n    pub fn get_hits(&self, timestamp: i32) -> i32 {\n        // Na mestu možda stoji stara sekunda, pa se svaka proverava.\n        self.slots\n            .iter()\n            .filter(|(second, _)| timestamp - second < 300)\n            .map(|(_, count)| count)\n            .sum()\n    }\n}\n\nimpl Default for HitCounter {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "second_counts": "use std::collections::VecDeque;\n\n#[derive(Default)]\npub struct HitCounter {\n    // Sekunda i broj pogodaka u njoj, najstarija napred.\n    seconds: VecDeque<(i32, i32)>,\n    // Zbir svih brojeva u redu, i isteklih koji još nisu izašli.\n    total: i32,\n}\n\nimpl HitCounter {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn hit(&mut self, timestamp: i32) {\n        self.total += 1;\n        match self.seconds.back_mut() {\n            // Ista sekunda kao kod prethodnog pogotka: samo brojač.\n            Some((second, count)) if *second == timestamp => *count += 1,\n            _ => {\n                // Red raste i kad niko ne pita. Sa 300 ranijih sekundi\n                // bar jedna je sigurno istekla, pa više od 300 nema.\n                if self.seconds.len() == 300 {\n                    self.forget_old(timestamp);\n                }\n                self.seconds.push_back((timestamp, 1));\n            }\n        }\n    }\n\n    pub fn get_hits(&mut self, timestamp: i32) -> i32 {\n        self.forget_old(timestamp);\n        self.total\n    }\n\n    fn forget_old(&mut self, now: i32) {\n        while let Some(&(second, count)) = self.seconds.front() {\n            // Prvi koji još važi zaustavlja čišćenje.\n            if now - second < 300 {\n                break;\n            }\n            // Cela sekunda izlazi odjednom, sa svim svojim pogocima.\n            self.seconds.pop_front();\n            self.total -= count;\n        }\n    }\n}\n"
 },
 "bench": {
  "reads": [
   {
    "n": 10,
    "all_hits": 8.5,
    "second_counts": 8.7,
    "ring_buffer": 52.7,
    "ring_total": 58.5
   },
   {
    "n": 100,
    "all_hits": 8.4,
    "second_counts": 8.3,
    "ring_buffer": 52.9,
    "ring_total": 9.2
   },
   {
    "n": 1000,
    "all_hits": 7.2,
    "second_counts": 5.6,
    "ring_buffer": 52.4,
    "ring_total": 3.6
   },
   {
    "n": 10000,
    "all_hits": 4.2,
    "second_counts": 3.6,
    "ring_buffer": 51,
    "ring_total": 2.5
   },
   {
    "n": 100000,
    "all_hits": 3.9,
    "second_counts": 3.4,
    "ring_buffer": 51.2,
    "ring_total": 2.4
   }
  ],
  "writes": [
   {
    "n": 10,
    "all_hits": 5.2,
    "second_counts": 7.3,
    "ring_buffer": 4.9,
    "ring_total": 112.7
   },
   {
    "n": 100,
    "all_hits": 5.7,
    "second_counts": 8,
    "ring_buffer": 5.6,
    "ring_total": 16.1
   },
   {
    "n": 1000,
    "all_hits": 5.2,
    "second_counts": 8.2,
    "ring_buffer": 7.1,
    "ring_total": 5.5
   },
   {
    "n": 10000,
    "all_hits": 4.8,
    "second_counts": 4.3,
    "ring_buffer": 4.3,
    "ring_total": 3.4
   },
   {
    "n": 100000,
    "all_hits": 3.8,
    "second_counts": 4.2,
    "ring_buffer": 4,
    "ring_total": 3.4
   }
  ],
  "short": [
   {
    "n": 10,
    "all_hits": 8.7,
    "second_counts": 9,
    "ring_buffer": 52.9,
    "ring_total": 58.7
   },
   {
    "n": 100,
    "all_hits": 6.1,
    "second_counts": 6.7,
    "ring_buffer": 52.6,
    "ring_total": 9.5
   },
   {
    "n": 1000,
    "all_hits": 4.7,
    "second_counts": 5.8,
    "ring_buffer": 53,
    "ring_total": 3.8
   },
   {
    "n": 10000,
    "all_hits": 4.7,
    "second_counts": 3.9,
    "ring_buffer": 52.6,
    "ring_total": 2.7
   },
   {
    "n": 100000,
    "all_hits": 4.7,
    "second_counts": 3.7,
    "ring_buffer": 49.1,
    "ring_total": 2.6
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "Default",
     "default.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
