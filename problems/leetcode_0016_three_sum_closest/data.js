// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {\n    let mut nums = nums;\n    nums.sort_unstable();\n\n    let mut best = nums[0] + nums[1] + nums[2];\n\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            // Treći broj bi najbolje bilo da bude baš ovoliki.\n            let need = target - nums[i] - nums[j];\n\n            // Traži se samo desno od j, da se isto mesto ne uzme dvaput.\n            let rest = &nums[j + 1..];\n\n            // Koliko ih je manje od potrebnog? Toliko je i mesto prvog\n            // broja koji nije manji.\n            let at = rest.partition_point(|&x| x < need);\n\n            // Najbliži je ili taj broj, ili onaj neposredno ispred njega.\n            // Opseg je skraćen na ivicama, pa suseda može i da ne bude.\n            let (from, to) = (at.saturating_sub(1), rest.len().min(at + 1));\n            for x in &rest[from..to] {\n                let sum = nums[i] + nums[j] + x;\n                if sum.abs_diff(target) < best.abs_diff(target) {\n                    best = sum;\n                }\n            }\n        }\n    }\n\n    best\n}\n",
  "brute_force": "pub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {\n    // Zadatak garantuje bar tri broja, pa je prvi zbir pravi kandidat.\n    let mut best = nums[0] + nums[1] + nums[2];\n\n    for i in 0..nums.len() {\n        for j in i + 1..nums.len() {\n            for k in j + 1..nums.len() {\n                let sum = nums[i] + nums[j] + nums[k];\n                // Bliži je onaj sa manjim rastojanjem, sa bilo koje strane.\n                if sum.abs_diff(target) < best.abs_diff(target) {\n                    best = sum;\n                }\n            }\n        }\n    }\n\n    best\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\npub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {\n    let mut nums = nums;\n    nums.sort_unstable();\n\n    let mut best = nums[0] + nums[1] + nums[2];\n\n    // Posle prvog broja moraju da ostanu još bar dva.\n    for i in 0..nums.len() - 2 {\n        let (mut l, mut r) = (i + 1, nums.len() - 1);\n\n        while l < r {\n            let sum = nums[i] + nums[l] + nums[r];\n\n            // Svaki zbir na koji se naiđe je kandidat, ne samo tačan.\n            if sum.abs_diff(target) < best.abs_diff(target) {\n                best = sum;\n            }\n\n            match sum.cmp(&target) {\n                // Sa manjim desnim bi zbir bio još manji, dakle i dalji.\n                Ordering::Less => l += 1,\n                // Sa većim levim bi zbir bio još veći, dakle i dalji.\n                Ordering::Greater => r -= 1,\n                // Rastojanje je nula, a bliže od toga ne postoji.\n                Ordering::Equal => return sum,\n            }\n        }\n    }\n\n    best\n}\n"
 },
 "bench": {
  "miss": [
   {
    "n": 10,
    "brute_force": 308,
    "binary_search": 484.5,
    "two_pointers": 173.4
   },
   {
    "n": 30,
    "brute_force": 8276.3,
    "binary_search": 6649.1,
    "two_pointers": 1652.5
   },
   {
    "n": 100,
    "brute_force": 310005,
    "binary_search": 95709.6,
    "two_pointers": 18721.2
   },
   {
    "n": 300,
    "brute_force": 8449546,
    "binary_search": 1026075.5,
    "two_pointers": 216111.6
   },
   {
    "n": 1000,
    "brute_force": 308399076,
    "binary_search": 13724331,
    "two_pointers": 1981580.3
   }
  ],
  "random": [
   {
    "n": 10,
    "brute_force": 306.7,
    "binary_search": 484.3,
    "two_pointers": 183.6
   },
   {
    "n": 30,
    "brute_force": 8245,
    "binary_search": 6293.1,
    "two_pointers": 397.8
   },
   {
    "n": 100,
    "brute_force": 309747.1,
    "binary_search": 95037.9,
    "two_pointers": 1371.1
   },
   {
    "n": 300,
    "brute_force": 8437255,
    "binary_search": 1031435.5,
    "two_pointers": 3425.1
   },
   {
    "n": 1000,
    "brute_force": 308051981,
    "binary_search": 13809185,
    "two_pointers": 13135.8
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
     "Sorting",
     "sortiranje.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "abs_diff",
     "abs-diff.html"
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
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
