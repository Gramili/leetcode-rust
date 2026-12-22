// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "compare_last": "use std::cmp::Ordering;\n\npub fn find_min(nums: Vec<i32>) -> i32 {\n    // Najmanji je uvek u delu [low, high], sa oba kraja.\n    let (mut low, mut high) = (0, nums.len() - 1);\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        match nums[middle].cmp(&nums[high]) {\n            // Prekid je desno od sredine, a sredina nije najmanja.\n            Ordering::Greater => low = middle + 1,\n            // Od sredine do kraja niz raste: sredina ostaje, desno otpada.\n            Ordering::Less => high = middle,\n            // Ne zna se na kojoj je strani prekid. Poslednji sme da\n            // otpadne, jer je sredina ista vrednost i ostaje u delu.\n            Ordering::Equal => high -= 1,\n        }\n    }\n    nums[low]\n}\n",
  "halves": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    fn smallest(part: &[i32]) -> i32 {\n        let (first, last) = (part[0], part[part.len() - 1]);\n        // Kad je poslednji veći od prvog, prekida nema i prvi je najmanji.\n        // Kod jednakih to ne važi: [1, 0, 1] ima prekid unutra.\n        if first < last || part.len() == 1 {\n            return first;\n        }\n        // Ne zna se gde je prekid, pa se gledaju obe polovine.\n        let (left, right) = part.split_at(part.len() / 2);\n        smallest(left).min(smallest(right))\n    }\n    smallest(&nums)\n}\n",
  "linear_scan": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    // Niz nikad nije prazan, pa min uvek nešto nađe.\n    nums.into_iter().min().unwrap()\n}\n",
  "trimmed_tail": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    let first = nums[0];\n\n    // Iza prekida broj jednak prvom sme da stoji samo na samom kraju.\n    // Taj kraj se skida, dok je dug po 16 brojeva: XOR je nula samo za\n    // jednake, a OR skupi sve razlike u jedan broj.\n    let mut end = nums.len();\n    for tail in nums.rchunks_exact(16) {\n        if tail.iter().fold(0, |diff, &x| diff | (x ^ first)) != 0 {\n            break;\n        }\n        end -= 16;\n    }\n\n    // Ostatak kraja se skida broj po broj. Ako su svi isti, ostaje prvi.\n    let end = nums[..end]\n        .iter()\n        .rposition(|&x| x != first)\n        .map_or(1, |i| i + 1);\n    let rest = &nums[..end];\n\n    // Sada su iza prekida svi strogo manji od prvog, a ispred nijedan.\n    // Granicu nalazi polovljenje, kao kad duplikata nema.\n    let pivot = rest.partition_point(|&x| x >= first);\n    rest.get(pivot).copied().unwrap_or(first)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "linear_scan": 12.2,
    "halves": 26.8,
    "compare_last": 28.1,
    "trimmed_tail": 15.7
   },
   {
    "n": 30,
    "linear_scan": 17.8,
    "halves": 37.9,
    "compare_last": 37.9,
    "trimmed_tail": 19.1
   },
   {
    "n": 100,
    "linear_scan": 35.2,
    "halves": 54.9,
    "compare_last": 52.2,
    "trimmed_tail": 27.1
   },
   {
    "n": 300,
    "linear_scan": 92.2,
    "halves": 79.7,
    "compare_last": 72.3,
    "trimmed_tail": 42
   },
   {
    "n": 1000,
    "linear_scan": 273.4,
    "halves": 119.4,
    "compare_last": 109.6,
    "trimmed_tail": 70.7
   },
   {
    "n": 3000,
    "linear_scan": 789.6,
    "halves": 202.4,
    "compare_last": 189,
    "trimmed_tail": 148.9
   },
   {
    "n": 5000,
    "linear_scan": 1305,
    "halves": 279.3,
    "compare_last": 262.8,
    "trimmed_tail": 223.8
   }
  ],
  "few": [
   {
    "n": 10,
    "linear_scan": 12.2,
    "halves": 29.2,
    "compare_last": 30.8,
    "trimmed_tail": 22.7
   },
   {
    "n": 30,
    "linear_scan": 18,
    "halves": 44.3,
    "compare_last": 40.2,
    "trimmed_tail": 29.5
   },
   {
    "n": 100,
    "linear_scan": 35.5,
    "halves": 91.9,
    "compare_last": 57.3,
    "trimmed_tail": 41
   },
   {
    "n": 300,
    "linear_scan": 91.8,
    "halves": 226.8,
    "compare_last": 96.6,
    "trimmed_tail": 64.3
   },
   {
    "n": 1000,
    "linear_scan": 273.3,
    "halves": 760.5,
    "compare_last": 216.5,
    "trimmed_tail": 106.3
   },
   {
    "n": 3000,
    "linear_scan": 786.5,
    "halves": 2114.7,
    "compare_last": 549,
    "trimmed_tail": 207.8
   },
   {
    "n": 5000,
    "linear_scan": 1299.8,
    "halves": 3473.6,
    "compare_last": 874,
    "trimmed_tail": 301.1
   }
  ],
  "flat": [
   {
    "n": 10,
    "linear_scan": 12.2,
    "halves": 35.8,
    "compare_last": 26.6,
    "trimmed_tail": 21.7
   },
   {
    "n": 30,
    "linear_scan": 17.9,
    "halves": 96.2,
    "compare_last": 39.5,
    "trimmed_tail": 32.5
   },
   {
    "n": 100,
    "linear_scan": 35.4,
    "halves": 319.6,
    "compare_last": 81.8,
    "trimmed_tail": 45.1
   },
   {
    "n": 300,
    "linear_scan": 91,
    "halves": 967.9,
    "compare_last": 188.6,
    "trimmed_tail": 70.1
   },
   {
    "n": 1000,
    "linear_scan": 273,
    "halves": 3527.7,
    "compare_last": 552.5,
    "trimmed_tail": 140.3
   },
   {
    "n": 3000,
    "linear_scan": 785.5,
    "halves": 10080.1,
    "compare_last": 1597.2,
    "trimmed_tail": 329.9
   },
   {
    "n": 5000,
    "linear_scan": 1300.2,
    "halves": 16388,
    "compare_last": 2605.1,
    "trimmed_tail": 512.8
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
    ],
    [
     "Rotated array",
     "rotiran-niz.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at",
     "split-at.html"
    ]
   ]
  ]
 ]
};
