// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_end": "pub fn h_index(citations: Vec<i32>) -> i32 {\n    let mut h = 0;\n    // Red je rastući, pa su najcitiraniji na kraju.\n    for &c in citations.iter().rev() {\n        if c <= h {\n            break;\n        }\n        h += 1;\n    }\n    h\n}\n",
  "gallop": "pub fn h_index(citations: Vec<i32>) -> i32 {\n    let n = citations.len();\n    // Bar h radova ima bar h citata: gleda se samo h-ti od kraja.\n    let holds = |h: usize| citations[n - h] as usize >= h;\n    let mut jump = 1;\n    while jump <= n && holds(jump) {\n        jump *= 2;\n    }\n    // Za low sigurno važi (nula uvek važi), a za high sigurno ne.\n    let (mut low, mut high) = (jump / 2, jump.min(n + 1));\n    while high - low > 1 {\n        let middle = low + (high - low) / 2;\n        if holds(middle) {\n            low = middle;\n        } else {\n            high = middle;\n        }\n    }\n    low as i32\n}\n",
  "halving": "pub fn h_index(citations: Vec<i32>) -> i32 {\n    let n = citations.len();\n    // Granica je u low..=high: pre low uslov ne važi, od high važi.\n    let (mut low, mut high) = (0, n);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        // Od srednjeg do kraja ima n - middle radova, a on je najslabiji.\n        if citations[middle] as usize >= n - middle {\n            high = middle;\n        } else {\n            low = middle + 1;\n        }\n    }\n    (n - low) as i32\n}\n"
 },
 "bench": {
  "even": [
   {
    "n": 10,
    "from_end": 13.1,
    "halving": 12.8,
    "gallop": 12.4,
    "bounded": 14
   },
   {
    "n": 100,
    "from_end": 67.6,
    "halving": 31.5,
    "gallop": 31.1,
    "bounded": 34.6
   },
   {
    "n": 1000,
    "from_end": 299.1,
    "halving": 57.6,
    "gallop": 56.2,
    "bounded": 67
   },
   {
    "n": 10000,
    "from_end": 540.9,
    "halving": 78.2,
    "gallop": 73.1,
    "bounded": 77.5
   },
   {
    "n": 100000,
    "from_end": 1086.5,
    "halving": 331.4,
    "gallop": 235,
    "bounded": 225.9
   }
  ],
  "few": [
   {
    "n": 10,
    "from_end": 17.5,
    "halving": 22.3,
    "gallop": 20,
    "bounded": 24.5
   },
   {
    "n": 100,
    "from_end": 22.2,
    "halving": 33.2,
    "gallop": 24.8,
    "bounded": 37.9
   },
   {
    "n": 1000,
    "from_end": 27.4,
    "halving": 43.4,
    "gallop": 30,
    "bounded": 49.2
   },
   {
    "n": 10000,
    "from_end": 43.7,
    "halving": 78.2,
    "gallop": 46.9,
    "bounded": 68.7
   },
   {
    "n": 100000,
    "from_end": 114.9,
    "halving": 349.9,
    "gallop": 109.1,
    "bounded": 214.2
   }
  ],
  "full": [
   {
    "n": 10,
    "from_end": 12.1,
    "halving": 11.8,
    "gallop": 11.7,
    "bounded": 12.9
   },
   {
    "n": 100,
    "from_end": 70.7,
    "halving": 18.2,
    "gallop": 22.9,
    "bounded": 21.1
   },
   {
    "n": 1000,
    "from_end": 562,
    "halving": 29,
    "gallop": 40.6,
    "bounded": 37.4
   },
   {
    "n": 10000,
    "from_end": 586,
    "halving": 61.1,
    "gallop": 60.4,
    "bounded": 56.4
   },
   {
    "n": 100000,
    "from_end": 1009,
    "halving": 287.4,
    "gallop": 199,
    "bounded": 182.2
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
     "Binary search",
     "binarna-pretraga.html"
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
     "Exponential search",
     "eksponencijalna-pretraga.html"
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
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
