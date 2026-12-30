// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "common_divisor": "pub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {\n    // Euklidov algoritam: zajednički delilac deli i ostatak.\n    fn gcd(mut a: i32, mut b: i32) -> i32 {\n        while b != 0 {\n            (a, b) = (b, a % b);\n        }\n        a\n    }\n\n    // Prazni sudovi su već nula litara. Izdvojeno je i zato što je za\n    // x = y = 0 delilac nula, a ostatak pri deljenju nulom ne postoji.\n    if target == 0 {\n        return true;\n    }\n\n    // Prvo zapremina, pa deljivost. Ako prvi uslov prođe, bar jedan sud\n    // je veći od nule, pa je i delilac veći od nule.\n    target <= x + y && target % gcd(x, y) == 0\n}\n",
  "one_way": "pub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {\n    // Više od oba puna suda ne staje, a oba puna su uvek moguća.\n    if target >= x + y {\n        return target == x + y;\n    }\n\n    // Pamti se samo ukupna voda. Pre svakog koraka je prelivena u drugi\n    // sud koliko staje, pa se iz zbira zna i koliko je u kom sudu.\n    let mut water = 0;\n    loop {\n        if water == target {\n            return true;\n        }\n        water = if water < y {\n            // Drugi sud nije pun, dakle prvi je prazan: napuni ga.\n            water + x\n        } else {\n            // Drugi sud je pun: prospi ga, a ostatak ostaje u prvom.\n            water - y\n        };\n        // Oba suda su opet prazna, i dalje bi se sve ponavljalo.\n        if water == 0 {\n            return false;\n        }\n    }\n}\n",
  "states": "use std::collections::{HashSet, VecDeque};\n\npub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {\n    // Stanje je par (voda u prvom, voda u drugom). Na početku su prazni.\n    let mut queue = VecDeque::from([(0, 0)]);\n    let mut seen = HashSet::from([(0, 0)]);\n\n    while let Some((a, b)) = queue.pop_front() {\n        // Traži se ukupna količina, pa se računa voda iz oba suda.\n        if a + b == target {\n            return true;\n        }\n\n        // Preliva se dok se izvor ne isprazni ili se drugi ne napuni.\n        let right = a.min(y - b);\n        let left = b.min(x - a);\n        let next = [\n            (x, b),                 // napuni prvi\n            (a, y),                 // napuni drugi\n            (0, b),                 // isprazni prvi\n            (a, 0),                 // isprazni drugi\n            (a - right, b + right), // prelij iz prvog u drugi\n            (a + left, b - left),   // prelij iz drugog u prvi\n        ];\n        for state in next {\n            // Upis je tačan samo prvi put, pa se ništa ne obrađuje dvaput.\n            if seen.insert(state) {\n                queue.push_back(state);\n            }\n        }\n    }\n\n    // Sva dostižna stanja su pregledana, a tražene količine nema.\n    false\n}\n"
 },
 "bench": {
  "coprime": [
   {
    "n": 10,
    "states": 2296.8,
    "one_way": 31.1,
    "common_divisor": 30.2,
    "binary_gcd": 18
   },
   {
    "n": 100,
    "states": 23770.3,
    "one_way": 258.1,
    "common_divisor": 47.8,
    "binary_gcd": 30.5
   },
   {
    "n": 1000,
    "states": 241270.2,
    "one_way": 2503.8,
    "common_divisor": 63.9,
    "binary_gcd": 41
   },
   {
    "n": 10000,
    "states": 2739328.5,
    "one_way": 23914.2,
    "common_divisor": 78.2,
    "binary_gcd": 51.3
   },
   {
    "n": 100000,
    "states": 24162978.6,
    "one_way": 240593.8,
    "common_divisor": 92.8,
    "binary_gcd": 61.4
   }
  ],
  "even": [
   {
    "n": 10,
    "states": 2095.9,
    "one_way": 25,
    "common_divisor": 26.4,
    "binary_gcd": 16.7
   },
   {
    "n": 100,
    "states": 17184.2,
    "one_way": 190.7,
    "common_divisor": 40.9,
    "binary_gcd": 25.9
   },
   {
    "n": 1000,
    "states": 177530.4,
    "one_way": 1789.6,
    "common_divisor": 57.2,
    "binary_gcd": 36.2
   },
   {
    "n": 10000,
    "states": 1888491.5,
    "one_way": 17591.5,
    "common_divisor": 71.2,
    "binary_gcd": 46.3
   },
   {
    "n": 100000,
    "states": 19740924.6,
    "one_way": 178542.1,
    "common_divisor": 86,
    "binary_gcd": 56.8
   }
  ],
  "first": [
   {
    "n": 10,
    "states": 348.2,
    "one_way": 4.3,
    "common_divisor": 27.6,
    "binary_gcd": 18.3
   },
   {
    "n": 100,
    "states": 348.1,
    "one_way": 4.3,
    "common_divisor": 44.5,
    "binary_gcd": 28.9
   },
   {
    "n": 1000,
    "states": 348.2,
    "one_way": 4.3,
    "common_divisor": 60.8,
    "binary_gcd": 39.1
   },
   {
    "n": 10000,
    "states": 348.1,
    "one_way": 4.3,
    "common_divisor": 75.2,
    "binary_gcd": 49.3
   },
   {
    "n": 100000,
    "states": 348.1,
    "one_way": 4.3,
    "common_divisor": 89.4,
    "binary_gcd": 59.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bezout's identity",
     "bezuova-jednakost.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Greatest common divisor",
     "najveci-zajednicki-delilac.html"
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
     "HashSet",
     "hashset.html"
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
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
