// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Osa je zadata krajnjim tačkama, a ostale samo potvrde ili obore.\npub fn is_reflected(points: Vec<Vec<i32>>) -> bool {\n    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);\n    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);\n    // dvostruko mesto ose: ceo broj i kad je osa na pola kvadratića\n    let sum = left + right;\n    points.iter().all(|p| {\n        // tačka na osi je sama svoj par, pa ne traži poseban slučaj\n        let twin = sum - p[0];\n        points.iter().any(|q| q[0] == twin && q[1] == p[1])\n    })\n}\n",
  "hash_set": "use std::collections::HashSet;\n\n/// Skup sam ukloni ponovljene tačke, a one odgovor i ne menjaju.\npub fn is_reflected(points: Vec<Vec<i32>>) -> bool {\n    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);\n    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);\n    // zbir krajnjih, a ne polovina: ostaje ceo broj\n    let sum = left + right;\n    let seen: HashSet<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();\n    // prva tačka bez para je dovoljna da se stane\n    seen.iter().all(|&(x, y)| seen.contains(&(sum - x, y)))\n}\n",
  "sorted_rows": "/// Tačke iste visine moraju da budu simetrične same za sebe.\npub fn is_reflected(points: Vec<Vec<i32>>) -> bool {\n    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);\n    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);\n    // x se meri od najlevlje tačke, pa par od d jeste width - d\n    let width = (right - left) as u32;\n    // gore y, dole x: poređenje brojeva je poređenje po redu, pa po x\n    let mut keys: Vec<i64> = points\n        .iter()\n        .map(|p| i64::from(p[1]) << 32 | i64::from(p[0] - left))\n        .collect();\n    keys.sort_unstable();\n    // ponovljene tačke su sada susedne\n    keys.dedup();\n    // red iste visine je neprekidan deo niza\n    keys.chunk_by(|a, b| a >> 32 == b >> 32).all(|row| {\n        // najlevlja može da bude par samo najdešnjoj, i tako ka sredini\n        let half = row.len().div_ceil(2);\n        let mut pairs = row.iter().zip(row.iter().rev()).take(half);\n        // donja 32 bita su x; sredina neparnog reda se poredi sama sa sobom\n        pairs.all(|(&l, &r)| l as u32 + r as u32 == width)\n    })\n}\n"
 },
 "bench": {
  "spread": [
   {
    "n": 10,
    "brute_force": 318.4,
    "sorted_rows": 323.9,
    "hash_set": 651.4,
    "first_checked": 367.9,
    "fast_hash": 369.9,
    "pairs": 363,
    "only_free": 150.9
   },
   {
    "n": 100,
    "brute_force": 7280,
    "sorted_rows": 3081.1,
    "hash_set": 7566.4,
    "first_checked": 3348.9,
    "fast_hash": 4820.3,
    "pairs": 4269.1,
    "only_free": 1337.9
   },
   {
    "n": 1000,
    "brute_force": 567596.7,
    "sorted_rows": 48300.7,
    "hash_set": 76182.6,
    "first_checked": 51461.2,
    "fast_hash": 48865.6,
    "pairs": 62815.7,
    "only_free": 12928.4
   },
   {
    "n": 10000,
    "brute_force": 99352441,
    "sorted_rows": 594832.3,
    "hash_set": 928599,
    "first_checked": 650586.3,
    "fast_hash": 668150.5,
    "pairs": 760307.2,
    "only_free": 326387.2
   }
  ],
  "rows": [
   {
    "n": 10,
    "brute_force": 319.8,
    "sorted_rows": 331.5,
    "hash_set": 671.1,
    "first_checked": 379.1,
    "fast_hash": 418.1,
    "pairs": 377.2,
    "only_free": 151.1
   },
   {
    "n": 100,
    "brute_force": 7273.1,
    "sorted_rows": 3123.7,
    "hash_set": 7695.8,
    "first_checked": 3391.6,
    "fast_hash": 4947.3,
    "pairs": 4070,
    "only_free": 1325.2
   },
   {
    "n": 1000,
    "brute_force": 566950.7,
    "sorted_rows": 47893.9,
    "hash_set": 76221,
    "first_checked": 50999.1,
    "fast_hash": 48909.2,
    "pairs": 58747.6,
    "only_free": 12940.4
   },
   {
    "n": 10000,
    "brute_force": 99592509,
    "sorted_rows": 590828.2,
    "hash_set": 928581.5,
    "first_checked": 644976,
    "fast_hash": 667126,
    "pairs": 717199.7,
    "only_free": 331834.4
   }
  ],
  "random": [
   {
    "n": 10,
    "brute_force": 188.2,
    "sorted_rows": 308.8,
    "hash_set": 477.4,
    "first_checked": 188.5,
    "fast_hash": 326.8,
    "pairs": 348,
    "only_free": 151.4
   },
   {
    "n": 100,
    "brute_force": 1721.5,
    "sorted_rows": 2885.1,
    "hash_set": 5720.8,
    "first_checked": 1720.2,
    "fast_hash": 4424.8,
    "pairs": 3752.6,
    "only_free": 1322.3
   },
   {
    "n": 1000,
    "brute_force": 17663.9,
    "sorted_rows": 46468.4,
    "hash_set": 56263.7,
    "first_checked": 17669,
    "fast_hash": 43178.1,
    "pairs": 57163.5,
    "only_free": 12909.8
   },
   {
    "n": 10000,
    "brute_force": 391397.6,
    "sorted_rows": 577954.7,
    "hash_set": 716012.5,
    "first_checked": 391572.2,
    "fast_hash": 564359.5,
    "pairs": 701672.7,
    "only_free": 327595.4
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
     "Math",
     "matematika.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "dedup",
     "dedup.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
