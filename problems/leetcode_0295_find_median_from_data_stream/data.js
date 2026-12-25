// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "const LOWEST: i32 = -100_000;\nconst VALUES: usize = 200_001;\nconst BLOCK: usize = 500;\n\npub struct MedianFinder {\n    len: u32,\n    // counts[v] je broj pojavljivanja vrednosti LOWEST + v.\n    counts: Vec<u32>,\n    // blocks[b] je zbir 500 uzastopnih brojača.\n    blocks: Vec<u32>,\n}\n\nimpl MedianFinder {\n    // Default nije potreban; LeetCode zove samo new.\n    #[allow(clippy::new_without_default)]\n    pub fn new() -> Self {\n        MedianFinder {\n            len: 0,\n            counts: vec![0; VALUES],\n            blocks: vec![0; VALUES.div_ceil(BLOCK)],\n        }\n    }\n\n    pub fn add_num(&mut self, num: i32) {\n        let v = (num - LOWEST) as usize;\n        self.counts[v] += 1;\n        self.blocks[v / BLOCK] += 1;\n        self.len += 1;\n    }\n\n    /// Broj na mestu k u uređenom nizu, brojano od nule.\n    fn nth(&self, mut k: u32) -> i32 {\n        // Ceo blok se preskače dok traženi nije u njemu.\n        let mut block = 0;\n        while self.blocks[block] <= k {\n            k -= self.blocks[block];\n            block += 1;\n        }\n        // Zatim isto to, vrednost po vrednost, unutar bloka.\n        let mut v = block * BLOCK;\n        while self.counts[v] <= k {\n            k -= self.counts[v];\n            v += 1;\n        }\n        LOWEST + v as i32\n    }\n\n    pub fn find_median(&self) -> f64 {\n        let upper = self.nth(self.len / 2);\n        if self.len % 2 == 1 {\n            return f64::from(upper);\n        }\n        let lower = self.nth(self.len / 2 - 1);\n        f64::from(lower + upper) / 2.0\n    }\n}\n",
  "on_demand": "#[derive(Default)]\npub struct MedianFinder {\n    // Redosled nije važan: svako pitanje sme da ga promeni.\n    numbers: Vec<i32>,\n}\n\nimpl MedianFinder {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, num: i32) {\n        self.numbers.push(num);\n    }\n\n    /// Premešta brojeve po nizu, pa mora &mut self.\n    pub fn find_median(&mut self) -> f64 {\n        let n = self.numbers.len();\n        // Na mesto n / 2 dolazi broj koji bi tu bio u uređenom nizu;\n        // levo od njega nijedan nije veći, desno nijedan nije manji.\n        let (smaller, middle, _) = self.numbers.select_nth_unstable(n / 2);\n        let upper = *middle;\n        if n % 2 == 1 {\n            return f64::from(upper);\n        }\n        // Paran broj: druga sredina je najveći od onih levo.\n        let lower = *smaller.iter().max().expect(\"bar jedan je levo\");\n        f64::from(lower + upper) / 2.0\n    }\n}\n",
  "sorted_vec": "#[derive(Default)]\npub struct MedianFinder {\n    // Uvek od najmanjeg ka najvećem.\n    sorted: Vec<i32>,\n}\n\nimpl MedianFinder {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, num: i32) {\n        // Mesto se nađe polovljenjem: ispred su svi manji od num.\n        let place = self.sorted.partition_point(|&x| x < num);\n        // Sve od tog mesta do kraja se pomeri za jedno udesno.\n        self.sorted.insert(place, num);\n    }\n\n    pub fn find_median(&self) -> f64 {\n        let n = self.sorted.len();\n        // Kad je n neparan, oba mesta su isto, pa je prosek taj broj.\n        let lower = self.sorted[(n - 1) / 2];\n        let upper = self.sorted[n / 2];\n        f64::from(lower + upper) / 2.0\n    }\n}\n",
  "two_heaps": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\nuse std::mem;\n\n#[derive(Default)]\npub struct MedianFinder {\n    // Manja polovina. Ima isto koliko i veća, ili jedan broj više.\n    low: BinaryHeap<i32>,\n    // Veća polovina. Reverse obrće poređenje: na vrhu je najmanji.\n    high: BinaryHeap<Reverse<i32>>,\n}\n\nimpl MedianFinder {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, num: i32) {\n        if self.low.len() == self.high.len() {\n            // Raste manja polovina. Ako je novi broj veći od najmanjeg\n            // u većoj, on ostaje tamo, a prelazi taj najmanji.\n            let moved = match self.high.peek_mut() {\n                Some(mut top) if num > top.0 => mem::replace(&mut top.0, num),\n                _ => num,\n            };\n            self.low.push(moved);\n        } else {\n            // Raste veća polovina, po istom pravilu sa druge strane.\n            let moved = match self.low.peek_mut() {\n                Some(mut top) if num < *top => mem::replace(&mut *top, num),\n                _ => num,\n            };\n            self.high.push(Reverse(moved));\n        }\n    }\n\n    pub fn find_median(&self) -> f64 {\n        let lower = *self.low.peek().expect(\"bar jedan broj\");\n        match self.high.peek() {\n            // Iste veličine: sredina je između dva vrha.\n            Some(Reverse(upper)) if self.low.len() == self.high.len() => {\n                f64::from(lower + upper) / 2.0\n            }\n            // Manja polovina ima jedan više, i on je u sredini.\n            _ => f64::from(lower),\n        }\n    }\n}\n"
 },
 "bench": {
  "each": [
   {
    "n": 10,
    "on_demand": 554.5,
    "sorted_vec": 493.4,
    "two_heaps": 434.9,
    "counting": 35366.2
   },
   {
    "n": 100,
    "on_demand": 20801.2,
    "sorted_vec": 4162.8,
    "two_heaps": 3742.1,
    "counting": 70936.4
   },
   {
    "n": 1000,
    "on_demand": 1188899.1,
    "sorted_vec": 70807.4,
    "two_heaps": 36203.4,
    "counting": 425421
   },
   {
    "n": 10000,
    "on_demand": 95817355,
    "sorted_vec": 3077685,
    "two_heaps": 442409,
    "counting": 4121063
   },
   {
    "n": 25000,
    "on_demand": null,
    "sorted_vec": 19587708,
    "two_heaps": 1197352.8,
    "counting": 10544262
   }
  ],
  "rising": [
   {
    "n": 10,
    "on_demand": 527.9,
    "sorted_vec": 398.9,
    "two_heaps": 343.5,
    "counting": 34958.2
   },
   {
    "n": 100,
    "on_demand": 13059.7,
    "sorted_vec": 2055.3,
    "two_heaps": 2118,
    "counting": 64975.4
   },
   {
    "n": 1000,
    "on_demand": 1161030.2,
    "sorted_vec": 24298.2,
    "two_heaps": 20238,
    "counting": 353159.7
   },
   {
    "n": 10000,
    "on_demand": 95482132.5,
    "sorted_vec": 393245.3,
    "two_heaps": 284506.5,
    "counting": 3369712
   },
   {
    "n": 25000,
    "on_demand": null,
    "sorted_vec": 984253,
    "two_heaps": 809784.2,
    "counting": 7995110
   }
  ],
  "falling": [
   {
    "n": 10,
    "on_demand": 483.4,
    "sorted_vec": 413.8,
    "two_heaps": 342.1,
    "counting": 36092.9
   },
   {
    "n": 100,
    "on_demand": 14688.5,
    "sorted_vec": 3519.9,
    "two_heaps": 2075.9,
    "counting": 77868.2
   },
   {
    "n": 1000,
    "on_demand": 1190896.4,
    "sorted_vec": 93367.4,
    "two_heaps": 20436.7,
    "counting": 501718.8
   },
   {
    "n": 10000,
    "on_demand": 95972743.5,
    "sorted_vec": 5775941,
    "two_heaps": 289842.1,
    "counting": 4737731.5
   },
   {
    "n": 25000,
    "on_demand": null,
    "sorted_vec": 39539481,
    "two_heaps": 831308.2,
    "counting": 11973424
   }
  ],
  "once": [
   {
    "n": 10,
    "on_demand": 263.7,
    "sorted_vec": 273.5,
    "two_heaps": 290.6,
    "counting": 31742.6
   },
   {
    "n": 100,
    "on_demand": 1122.1,
    "sorted_vec": 3133.4,
    "two_heaps": 3037.7,
    "counting": 32390.1
   },
   {
    "n": 1000,
    "on_demand": 6261.6,
    "sorted_vec": 67036.2,
    "two_heaps": 32532,
    "counting": 36414.1
   },
   {
    "n": 10000,
    "on_demand": 59082.8,
    "sorted_vec": 3071539.5,
    "two_heaps": 372590.8,
    "counting": 81023.1
   },
   {
    "n": 25000,
    "on_demand": 162336.8,
    "sorted_vec": 19445379,
    "two_heaps": 1039414.8,
    "counting": 154408.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Median",
     "medijana.html"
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
     "Insertion sort",
     "sortiranje-umetanjem.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Two heaps",
     "dva-hipa.html"
    ],
    [
     "Value buckets",
     "kante-po-vrednosti.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "Default",
     "default.html"
    ],
    [
     "f64",
     "f64.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ]
   ]
  ]
 ]
};
