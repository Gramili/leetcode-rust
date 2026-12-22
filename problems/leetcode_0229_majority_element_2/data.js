// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_count": "use std::collections::HashMap;\n\npub fn majority_element(nums: Vec<i32>) -> Vec<i32> {\n    // Najmanji broj pojavljivanja koji je strogo više od trećine.\n    let need = nums.len() / 3 + 1;\n    let mut counts: HashMap<i32, usize> = HashMap::new();\n    let mut result = Vec::new();\n    for x in nums {\n        let count = counts.entry(x).or_default();\n        *count += 1;\n        // Jednakost, a ne „bar toliko“: brojač kroz tu vrednost prođe samo\n        // jednom, pa se isti broj ne upiše dvaput.\n        if *count == need {\n            result.push(x);\n        }\n    }\n    result\n}\n",
  "sorted_spots": "pub fn majority_element(mut nums: Vec<i32>) -> Vec<i32> {\n    // Najmanji broj pojavljivanja koji je strogo više od trećine.\n    let need = nums.len() / 3 + 1;\n    // Isti brojevi sada stoje jedan do drugog.\n    nums.sort_unstable();\n    let mut result = Vec::new();\n    // Niz od bar `need` istih ne može da stane između ovih mesta.\n    for spot in [need - 1, 2 * need - 1] {\n        // Kod kratkih nizova drugo mesto ne postoji.\n        let Some(&x) = nums.get(spot) else { break };\n        // Oba mesta mogu da padnu u isti niz jednakih.\n        if result.last() == Some(&x) {\n            continue;\n        }\n        // Prvi primerak, pa da li je isti broj i need − 1 mesta dalje.\n        let first = nums.partition_point(|&y| y < x);\n        if nums.get(first + need - 1) == Some(&x) {\n            result.push(x);\n        }\n    }\n    result\n}\n",
  "two_votes": "pub fn majority_element(nums: Vec<i32>) -> Vec<i32> {\n    // Dva mesta za kandidate: (vrednost, glasovi). Bez glasova je prazno.\n    let (mut a, mut b) = ((0, 0), (0, 0));\n    for &x in &nums {\n        // Prvo jednakost sa oba, pa tek onda prazno mesto. Obrnuto bi isti\n        // broj mogao da zauzme oba mesta.\n        if x == a.0 {\n            a.1 += 1;\n        } else if x == b.0 {\n            b.1 += 1;\n        } else if a.1 == 0 {\n            a = (x, 1);\n        } else if b.1 == 0 {\n            b = (x, 1);\n        } else {\n            // Tri različita broja: x i po jedan primerak oba kandidata.\n            a.1 -= 1;\n            b.1 -= 1;\n        }\n    }\n    // Glasovi nisu broj pojavljivanja, pa se kandidati broje ispočetka.\n    let mut result = Vec::new();\n    for (x, votes) in [a, b] {\n        if votes > 0 && nums.iter().filter(|&&y| y == x).count() > nums.len() / 3 {\n            result.push(x);\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "two": [
   {
    "n": 10,
    "hash_count": 314.8,
    "sorted_spots": 107.9,
    "two_votes": 97.7
   },
   {
    "n": 30,
    "hash_count": 901.7,
    "sorted_spots": 222.2,
    "two_votes": 204.3
   },
   {
    "n": 100,
    "hash_count": 3087.3,
    "sorted_spots": 595.7,
    "two_votes": 569.6
   },
   {
    "n": 1000,
    "hash_count": 27599.2,
    "sorted_spots": 5570.4,
    "two_votes": 5218.1
   },
   {
    "n": 10000,
    "hash_count": 263973.2,
    "sorted_spots": 62946.7,
    "two_votes": 51573.9
   },
   {
    "n": 50000,
    "hash_count": 1767434.3,
    "sorted_spots": 346936.1,
    "two_votes": 258903.1
   }
  ],
  "one": [
   {
    "n": 10,
    "hash_count": 252.4,
    "sorted_spots": 77.3,
    "two_votes": 76.8
   },
   {
    "n": 30,
    "hash_count": 696.5,
    "sorted_spots": 199,
    "two_votes": 125.2
   },
   {
    "n": 100,
    "hash_count": 2367.4,
    "sorted_spots": 402.8,
    "two_votes": 293.7
   },
   {
    "n": 1000,
    "hash_count": 22046.4,
    "sorted_spots": 3654.2,
    "two_votes": 2378.8
   },
   {
    "n": 10000,
    "hash_count": 236230.8,
    "sorted_spots": 40912.7,
    "two_votes": 23045.2
   },
   {
    "n": 50000,
    "hash_count": 1131904.6,
    "sorted_spots": 223068.5,
    "two_votes": 115908.7
   }
  ],
  "none": [
   {
    "n": 10,
    "hash_count": 453,
    "sorted_spots": 103.1,
    "two_votes": 45.7
   },
   {
    "n": 30,
    "hash_count": 1822.6,
    "sorted_spots": 200.3,
    "two_votes": 70.1
   },
   {
    "n": 100,
    "hash_count": 4018.5,
    "sorted_spots": 864.2,
    "two_votes": 226.7
   },
   {
    "n": 1000,
    "hash_count": 48595.1,
    "sorted_spots": 11310.5,
    "two_votes": 1966.8
   },
   {
    "n": 10000,
    "hash_count": 425140.6,
    "sorted_spots": 140768.8,
    "two_votes": 19590.9
   },
   {
    "n": 50000,
    "hash_count": 2615185,
    "sorted_spots": 801709.6,
    "two_votes": 106461.1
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Boyer-Moore voting",
     "bojer-murovo-glasanje.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "entry",
     "entry.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ]
   ]
  ]
 ]
};
