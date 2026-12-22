// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "expand": "pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Koji od jednakih će biti nađen, dokumentacija ne obećava.\n    let Ok(found) = nums.binary_search(&target) else {\n        return vec![-1, -1];\n    };\n\n    // Ulevo dok je sused isti.\n    let mut first = found;\n    while first > 0 && nums[first - 1] == target {\n        first -= 1;\n    }\n\n    // Udesno dok je sused isti.\n    let mut last = found;\n    while last + 1 < nums.len() && nums[last + 1] == target {\n        last += 1;\n    }\n\n    vec![first as i32, last as i32]\n}\n",
  "gallop": "pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Prvo mesto na kom broj nije manji od traženog.\n    let first = nums.partition_point(|&x| x < target);\n    if nums.get(first) != Some(&target) {\n        return vec![-1, -1];\n    }\n\n    // Skači sve dalje od početka, dok se vidi isti broj.\n    let rest = &nums[first..];\n    let mut step = 1;\n    while step < rest.len() && rest[step] == target {\n        step *= 2;\n    }\n\n    // Kraj je između poslednjeg uspešnog skoka i prvog neuspešnog.\n    let from = step / 2;\n    let to = step.min(rest.len());\n    let count = from + rest[from..to].partition_point(|&x| x == target);\n\n    vec![first as i32, (first + count - 1) as i32]\n}\n",
  "linear_scan": "pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    let (mut first, mut last) = (-1, -1);\n\n    for (i, &x) in nums.iter().enumerate() {\n        if x == target {\n            // Prvi pogodak se pamti samo jednom.\n            if first == -1 {\n                first = i as i32;\n            }\n            // Poslednji se pomera sa svakim novim.\n            last = i as i32;\n        }\n    }\n\n    vec![first, last]\n}\n",
  "two_boundaries": "pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Koliko je brojeva manjih od traženog? Toliko je i mesto prvog\n    // koji nije manji.\n    let first = nums.partition_point(|&x| x < target);\n\n    // Na tom mestu može da bude i veći broj, ili kraj niza.\n    if nums.get(first) != Some(&target) {\n        return vec![-1, -1];\n    }\n\n    // Isto pitanje sa <= daje mesto odmah iza grupe. Sve levo od first\n    // je manje, pa se traži samo u ostatku.\n    let count = nums[first..].partition_point(|&x| x <= target);\n\n    vec![first as i32, (first + count - 1) as i32]\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "linear_scan": 49.3,
    "expand": 53,
    "gallop": 55.5,
    "two_boundaries": 52.3
   },
   {
    "n": 30,
    "linear_scan": 70.9,
    "expand": 56.9,
    "gallop": 59.4,
    "two_boundaries": 58.7
   },
   {
    "n": 100,
    "linear_scan": 149.6,
    "expand": 67.2,
    "gallop": 70.7,
    "two_boundaries": 74.3
   },
   {
    "n": 300,
    "linear_scan": 357.1,
    "expand": 86.8,
    "gallop": 87,
    "two_boundaries": 95.1
   },
   {
    "n": 1000,
    "linear_scan": 1081,
    "expand": 115.3,
    "gallop": 115.2,
    "two_boundaries": 128
   },
   {
    "n": 3000,
    "linear_scan": 3149.8,
    "expand": 182.7,
    "gallop": 182.7,
    "two_boundaries": 202.4
   },
   {
    "n": 10000,
    "linear_scan": 10406.5,
    "expand": 363.2,
    "gallop": 360,
    "two_boundaries": 393
   },
   {
    "n": 30000,
    "linear_scan": 30590,
    "expand": 420,
    "gallop": 416.5,
    "two_boundaries": 498.1
   },
   {
    "n": 100000,
    "linear_scan": 101722.4,
    "expand": 469.6,
    "gallop": 466.2,
    "two_boundaries": 586.7
   }
  ],
  "long": [
   {
    "n": 10,
    "linear_scan": 48.7,
    "expand": 48.6,
    "gallop": 56.1,
    "two_boundaries": 49.3
   },
   {
    "n": 30,
    "linear_scan": 69.3,
    "expand": 57.7,
    "gallop": 57.4,
    "two_boundaries": 57.9
   },
   {
    "n": 100,
    "linear_scan": 153,
    "expand": 95.7,
    "gallop": 74.4,
    "two_boundaries": 75
   },
   {
    "n": 300,
    "linear_scan": 365.5,
    "expand": 164.7,
    "gallop": 98.6,
    "two_boundaries": 96.4
   },
   {
    "n": 1000,
    "linear_scan": 1108.1,
    "expand": 380.6,
    "gallop": 131.8,
    "two_boundaries": 134
   },
   {
    "n": 3000,
    "linear_scan": 3226.3,
    "expand": 985.9,
    "gallop": 211.1,
    "two_boundaries": 208.8
   },
   {
    "n": 10000,
    "linear_scan": 10576.8,
    "expand": 3008.1,
    "gallop": 385.3,
    "two_boundaries": 379.9
   },
   {
    "n": 30000,
    "linear_scan": 31379,
    "expand": 8483.8,
    "gallop": 497.6,
    "two_boundaries": 488.3
   },
   {
    "n": 100000,
    "linear_scan": 103957.2,
    "expand": 27327.5,
    "gallop": 625,
    "two_boundaries": 616.3
   }
  ],
  "miss": [
   {
    "n": 10,
    "linear_scan": 41.3,
    "expand": 35.2,
    "gallop": 41.1,
    "two_boundaries": 40.8
   },
   {
    "n": 30,
    "linear_scan": 60.2,
    "expand": 40.6,
    "gallop": 43.1,
    "two_boundaries": 43
   },
   {
    "n": 100,
    "linear_scan": 137.6,
    "expand": 50.7,
    "gallop": 51.5,
    "two_boundaries": 51.7
   },
   {
    "n": 300,
    "linear_scan": 333.2,
    "expand": 66.2,
    "gallop": 67.3,
    "two_boundaries": 66.4
   },
   {
    "n": 1000,
    "linear_scan": 1019.8,
    "expand": 92.8,
    "gallop": 92,
    "two_boundaries": 91.1
   },
   {
    "n": 3000,
    "linear_scan": 2977.7,
    "expand": 160.5,
    "gallop": 160.5,
    "two_boundaries": 161.2
   },
   {
    "n": 10000,
    "linear_scan": 9768.3,
    "expand": 323.9,
    "gallop": 321.3,
    "two_boundaries": 322
   },
   {
    "n": 30000,
    "linear_scan": 28890.6,
    "expand": 379.5,
    "gallop": 376.9,
    "two_boundaries": 376.4
   },
   {
    "n": 100000,
    "linear_scan": 96003.8,
    "expand": 443.5,
    "gallop": 438.2,
    "two_boundaries": 433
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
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
     "binary_search",
     "binary-search.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
