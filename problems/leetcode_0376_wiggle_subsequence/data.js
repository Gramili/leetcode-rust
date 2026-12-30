// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "turning_points": "use std::cmp::Ordering;\n\npub fn wiggle_max_length(nums: Vec<i32>) -> i32 {\n    // Prvi broj se uvek računa. Smera još nema.\n    let mut count = 1;\n    let mut direction = Ordering::Equal;\n    for pair in nums.windows(2) {\n        let step = pair[1].cmp(&pair[0]);\n        // Ravan korak se preskače, a stari smer ostaje zapamćen.\n        if step != Ordering::Equal && step != direction {\n            count += 1;\n            direction = step;\n        }\n    }\n    count\n}\n",
  "two_numbers": "pub fn wiggle_max_length(nums: Vec<i32>) -> i32 {\n    // Poslednja razlika je penjanje (up) ili spuštanje (down).\n    let (mut up, mut down) = (1, 1);\n    for pair in nums.windows(2) {\n        let (before, x) = (pair[0], pair[1]);\n        // Oba nova broja se računaju iz starih, pa se upisuju zajedno.\n        // Kad su susedi jednaki, nijedan uslov ne važi i sve ostaje isto.\n        (up, down) = (\n            if x > before { down + 1 } else { up },\n            if x < before { up + 1 } else { down },\n        );\n    }\n    up.max(down)\n}\n",
  "two_tables": "pub fn wiggle_max_length(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    // Sam broj je podniz dužine 1, i to u obe tabele.\n    let (mut up, mut down) = (vec![1; n], vec![1; n]);\n    let mut longest = 1;\n    for i in 1..n {\n        for j in 0..i {\n            if nums[j] < nums[i] {\n                // Penjanje j -> i sme samo posle spuštanja u j.\n                up[i] = up[i].max(down[j] + 1);\n            } else if nums[j] > nums[i] {\n                down[i] = down[i].max(up[j] + 1);\n            }\n            // Jednaki se ne nastavljaju: razlika nula nije ni gore ni dole.\n        }\n        longest = longest.max(up[i]).max(down[i]);\n    }\n    longest\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "two_tables": 263.9,
    "two_numbers": 29.1,
    "turning_points": 36.8,
    "with_match": 64.7
   },
   {
    "n": 100,
    "two_tables": 16047.2,
    "two_numbers": 135.7,
    "turning_points": 224.2,
    "with_match": 498.6
   },
   {
    "n": 1000,
    "two_tables": 1404875.5,
    "two_numbers": 1171.1,
    "turning_points": 2209.9,
    "with_match": 4841.6
   },
   {
    "n": 10000,
    "two_tables": 171828178,
    "two_numbers": 11629.5,
    "turning_points": 22100.3,
    "with_match": 48346.2
   }
  ],
  "flat": [
   {
    "n": 10,
    "two_tables": 325.9,
    "two_numbers": 29.2,
    "turning_points": 36.8,
    "with_match": 80
   },
   {
    "n": 100,
    "two_tables": 18450.2,
    "two_numbers": 135.3,
    "turning_points": 224.8,
    "with_match": 654.4
   },
   {
    "n": 1000,
    "two_tables": 829573.9,
    "two_numbers": 1173.5,
    "turning_points": 2214.4,
    "with_match": 6411.6
   },
   {
    "n": 10000,
    "two_tables": 197173936,
    "two_numbers": 11593.7,
    "turning_points": 22011.4,
    "with_match": 63913
   }
  ],
  "slopes": [
   {
    "n": 10,
    "two_tables": 137.7,
    "two_numbers": 29.3,
    "turning_points": 36.8,
    "with_match": 33
   },
   {
    "n": 100,
    "two_tables": 11463.4,
    "two_numbers": 135.9,
    "turning_points": 224.7,
    "with_match": 196
   },
   {
    "n": 1000,
    "two_tables": 1230975.4,
    "two_numbers": 1211.3,
    "turning_points": 2263.6,
    "with_match": 1803.1
   },
   {
    "n": 10000,
    "two_tables": 124690990,
    "two_numbers": 11638.7,
    "turning_points": 22094.6,
    "with_match": 17871.5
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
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
     "Ordering",
     "ordering.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
