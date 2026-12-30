// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    let mut best = 0;\n    for start in 0..nums.len() {\n        let mut zeros = 0;\n        for (len, &x) in (1..).zip(&nums[start..]) {\n            zeros += 1 - x;\n            // Jedna nula sme da se okrene, druga više ne.\n            if zeros == 2 {\n                break;\n            }\n            best = best.max(len);\n        }\n    }\n    best\n}\n",
  "two_counters": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    // Oba niza se završavaju na poslednjem pročitanom broju.\n    let (mut clean, mut flipped, mut best) = (0, 0, 0);\n    for x in nums {\n        if x == 1 {\n            clean += 1;\n            flipped += 1;\n        } else {\n            // Okreće se ova nula, pa ispred nje ne sme nijedna druga.\n            flipped = clean + 1;\n            clean = 0;\n        }\n        best = best.max(flipped);\n    }\n    best\n}\n",
  "window": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    // Koliko nula sme da se okrene. Za „najviše k“ menja se samo ovo.\n    const FLIPS: i32 = 1;\n    let (mut left, mut zeros, mut best) = (0, 0, 0);\n    for (right, &x) in nums.iter().enumerate() {\n        zeros += 1 - x;\n        // Previše nula: levi kraj ide dok jedna ne izađe.\n        while zeros > FLIPS {\n            zeros -= 1 - nums[left];\n            left += 1;\n        }\n        best = best.max(right + 1 - left);\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 76.5,
    "window": 63.7,
    "two_counters": 25.6,
    "steady": 44,
    "jump": 59.1
   },
   {
    "n": 100,
    "brute_force": 757.8,
    "window": 545.8,
    "two_counters": 159.3,
    "steady": 205.6,
    "jump": 328.6
   },
   {
    "n": 1000,
    "brute_force": 7429.2,
    "window": 5240.3,
    "two_counters": 1345,
    "steady": 1410.2,
    "jump": 1659.4
   },
   {
    "n": 10000,
    "brute_force": 73563.2,
    "window": 52029.2,
    "two_counters": 13181.9,
    "steady": 13149.6,
    "jump": 11524.4
   },
   {
    "n": 100000,
    "brute_force": 719469.4,
    "window": 560821,
    "two_counters": 130770.5,
    "steady": 129028.2,
    "jump": 85533.5
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 65.8,
    "window": 26.6,
    "two_counters": 25.8,
    "steady": 22.3,
    "jump": 22.8
   },
   {
    "n": 100,
    "brute_force": 4476.7,
    "window": 173.1,
    "two_counters": 138.1,
    "steady": 119.3,
    "jump": 136.3
   },
   {
    "n": 1000,
    "brute_force": 149304.9,
    "window": 1966,
    "two_counters": 1133,
    "steady": 1102.1,
    "jump": 1218
   },
   {
    "n": 10000,
    "brute_force": 1713317.8,
    "window": 20600.5,
    "two_counters": 11224,
    "steady": 10935.8,
    "jump": 6278.2
   },
   {
    "n": 100000,
    "brute_force": 20359267,
    "window": 243857,
    "two_counters": 131026.7,
    "steady": 129644.1,
    "jump": 27536
   }
  ],
  "ones": [
   {
    "n": 10,
    "brute_force": 65.4,
    "window": 26.2,
    "two_counters": 25.8,
    "steady": 22.1,
    "jump": 22.7
   },
   {
    "n": 100,
    "brute_force": 4718.3,
    "window": 162.4,
    "two_counters": 137.8,
    "steady": 112.9,
    "jump": 121.4
   },
   {
    "n": 1000,
    "brute_force": 410977.5,
    "window": 1401.7,
    "two_counters": 1139.5,
    "steady": 937.7,
    "jump": 964.4
   },
   {
    "n": 10000,
    "brute_force": 39955611.2,
    "window": 13793.1,
    "two_counters": 11090.6,
    "steady": 9208.9,
    "jump": 9416.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "window": 162852.8,
    "two_counters": 130838.5,
    "steady": 108360.1,
    "jump": 110129.7
   }
  ],
  "zeros": [
   {
    "n": 10,
    "brute_force": 36,
    "window": 37.8,
    "two_counters": 30.4,
    "steady": 30.2,
    "jump": 36.3
   },
   {
    "n": 100,
    "brute_force": 186.9,
    "window": 218.2,
    "two_counters": 138.1,
    "steady": 140,
    "jump": 239.7
   },
   {
    "n": 1000,
    "brute_force": 1632,
    "window": 2025.8,
    "two_counters": 1144.9,
    "steady": 1129.8,
    "jump": 2154.9
   },
   {
    "n": 10000,
    "brute_force": 16086,
    "window": 19310.4,
    "two_counters": 11087.6,
    "steady": 10907.6,
    "jump": 21254.9
   },
   {
    "n": 100000,
    "brute_force": 159651.5,
    "window": 191994.6,
    "two_counters": 110270.9,
    "steady": 108287.2,
    "jump": 211538.7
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
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
