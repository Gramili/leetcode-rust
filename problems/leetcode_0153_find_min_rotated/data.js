// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "compare_last": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    // Najmanji je uvek u delu [low, high], sa oba kraja.\n    let (mut low, mut high) = (0, nums.len() - 1);\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if nums[middle] > nums[high] {\n            // Od sredine do kraja niz negde opada, dakle tamo je prekid,\n            // a sredina je ispred njega i ne može biti najmanja.\n            low = middle + 1;\n        } else {\n            // Od sredine do kraja niz raste, pa je sredina najmanja u tom\n            // delu. Ona ostaje, a sve desno od nje otpada.\n            high = middle;\n        }\n    }\n    nums[low]\n}\n",
  "first_break": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    let first = nums[0];\n\n    // Ispred prekida nijedan broj nije manji od prvog, a iza su svi manji.\n    // Granicu između ta dva dela nalazi polovljenje iz biblioteke.\n    let pivot = nums.partition_point(|&x| x >= first);\n\n    // Na granici je najmanji broj. Ako je granica iza kraja, niz nije\n    // zarotiran, pa je najmanji baš prvi.\n    nums.get(pivot).copied().unwrap_or(first)\n}\n",
  "halves": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    fn smallest(part: &[i32]) -> i32 {\n        let (first, last) = (part[0], part[part.len() - 1]);\n        // Bez prekida je deo rastući, pa je prvi najmanji. Ovo pokriva i\n        // deo od jednog broja, gde su prvi i poslednji isto mesto.\n        if first <= last {\n            return first;\n        }\n        // Prekid je unutra. Posle podele je bar jedna polovina bez\n        // prekida, pa se ona reši u prvom sledećem pozivu.\n        let (left, right) = part.split_at(part.len() / 2);\n        smallest(left).min(smallest(right))\n    }\n    smallest(&nums)\n}\n",
  "linear_scan": "pub fn find_min(nums: Vec<i32>) -> i32 {\n    // Niz nikad nije prazan, pa min uvek nešto nađe.\n    nums.into_iter().min().unwrap()\n}\n"
 },
 "bench": {
  "rotated": [
   {
    "n": 10,
    "linear_scan": 12.3,
    "halves": 26.5,
    "compare_last": 24.5,
    "first_break": 14.2
   },
   {
    "n": 30,
    "linear_scan": 18.1,
    "halves": 36.9,
    "compare_last": 32.6,
    "first_break": 16.2
   },
   {
    "n": 100,
    "linear_scan": 35.2,
    "halves": 51.7,
    "compare_last": 43.2,
    "first_break": 23.6
   },
   {
    "n": 300,
    "linear_scan": 91.5,
    "halves": 71.9,
    "compare_last": 59.7,
    "first_break": 37.3
   },
   {
    "n": 1000,
    "linear_scan": 272,
    "halves": 112.3,
    "compare_last": 99.9,
    "first_break": 65.2
   },
   {
    "n": 3000,
    "linear_scan": 784.6,
    "halves": 189.3,
    "compare_last": 174.6,
    "first_break": 141.2
   },
   {
    "n": 5000,
    "linear_scan": 1296.2,
    "halves": 262.9,
    "compare_last": 246.5,
    "first_break": 213.8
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
     "get",
     "get.html"
    ],
    [
     "partition_point",
     "partition-point.html"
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
