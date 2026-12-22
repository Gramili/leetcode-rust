// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    // Manje od svakog mogućeg zbira, pa ga prvi deo sigurno zameni.\n    let mut best = i32::MIN;\n\n    for start in 0..nums.len() {\n        // Zbir dela koji počinje na start. Svaki sledeći kraj dodaje\n        // samo jedan broj, pa se ne sabira iz početka.\n        let mut sum = 0;\n        for &x in &nums[start..] {\n            sum += x;\n            best = best.max(sum);\n        }\n    }\n    best\n}\n",
  "divide": "pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    /// Sve što druga polovina treba da zna o ovoj.\n    struct Part {\n        total: i32,  // zbir celog dela\n        prefix: i32, // najveći zbir koji počinje na levoj ivici\n        suffix: i32, // najveći zbir koji se završava na desnoj ivici\n        best: i32,   // najveći zbir bilo gde unutra\n    }\n\n    fn solve(nums: &[i32]) -> Part {\n        // Jedan broj: sva četiri odgovora su on sam.\n        if let &[x] = nums {\n            return Part {\n                total: x,\n                prefix: x,\n                suffix: x,\n                best: x,\n            };\n        }\n\n        let (left, right) = nums.split_at(nums.len() / 2);\n        let (l, r) = (solve(left), solve(right));\n\n        Part {\n            total: l.total + r.total,\n            // Ili ostaje u levoj polovini, ili je pređe celu.\n            prefix: l.prefix.max(l.total + r.prefix),\n            suffix: r.suffix.max(r.total + l.suffix),\n            // Treća mogućnost je deo koji prelazi preko sredine.\n            best: l.best.max(r.best).max(l.suffix + r.prefix),\n        }\n    }\n\n    solve(&nums).best\n}\n",
  "kadane": "pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    // Kroz niz se nose dva broja: najbolji zbir do sada, i najbolji zbir\n    // koji se završava na prethodnom mestu.\n    let start = (i32::MIN, 0);\n\n    let (best, _) = nums.iter().fold(start, |(best, ending), &x| {\n        // Nastavi prethodni deo samo ako pomaže; inače kreni od x.\n        let ending = ending.max(0) + x;\n        (best.max(ending), ending)\n    });\n    best\n}\n",
  "lowest_prefix": "pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n    // sum je zbir od početka dovde, a lowest najmanji takav zbir pre\n    // sadašnjeg broja. Nula je zbir pre prvog broja.\n    let (mut sum, mut lowest) = (0, 0);\n    let mut best = i32::MIN;\n\n    for x in nums {\n        sum += x;\n        // Najbolji deo koji se završava ovde: sve dovde, bez početka\n        // koji najviše smeta.\n        best = best.max(sum - lowest);\n        // Tek sada, jer deo mora da ima bar jedan broj.\n        lowest = lowest.min(sum);\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 49.6,
    "divide": 71.8,
    "kadane": 18.2,
    "lowest_prefix": 19.3
   },
   {
    "n": 30,
    "brute_force": 373.8,
    "divide": 207.5,
    "kadane": 44.4,
    "lowest_prefix": 38.5
   },
   {
    "n": 100,
    "brute_force": 4009.5,
    "divide": 674.8,
    "kadane": 139.4,
    "lowest_prefix": 109.8
   },
   {
    "n": 300,
    "brute_force": 35729.8,
    "divide": 2030.1,
    "kadane": 389.9,
    "lowest_prefix": 307.3
   },
   {
    "n": 1000,
    "brute_force": 397391.4,
    "divide": 6859.7,
    "kadane": 1268.5,
    "lowest_prefix": 996.7
   },
   {
    "n": 3000,
    "brute_force": 3564056.9,
    "divide": 20183.2,
    "kadane": 3770.2,
    "lowest_prefix": 2961.6
   },
   {
    "n": 10000,
    "brute_force": 39577452.5,
    "divide": 67463.4,
    "kadane": 12492.5,
    "lowest_prefix": 9849.2
   },
   {
    "n": 30000,
    "brute_force": null,
    "divide": 204147.8,
    "kadane": 37108.9,
    "lowest_prefix": 29003.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide": 679871.5,
    "kadane": 123019.4,
    "lowest_prefix": 96347.1
   }
  ],
  "rising": [
   {
    "n": 10,
    "brute_force": 49.7,
    "divide": 71.8,
    "kadane": 18.1,
    "lowest_prefix": 19.3
   },
   {
    "n": 30,
    "brute_force": 375.7,
    "divide": 206.2,
    "kadane": 44.5,
    "lowest_prefix": 38.5
   },
   {
    "n": 100,
    "brute_force": 4009.2,
    "divide": 676.9,
    "kadane": 139.4,
    "lowest_prefix": 109.7
   },
   {
    "n": 300,
    "brute_force": 35719.3,
    "divide": 2029.3,
    "kadane": 389.3,
    "lowest_prefix": 306.2
   },
   {
    "n": 1000,
    "brute_force": 395706,
    "divide": 6803.4,
    "kadane": 1268.6,
    "lowest_prefix": 996.5
   },
   {
    "n": 3000,
    "brute_force": 3562876.7,
    "divide": 20184.5,
    "kadane": 3777,
    "lowest_prefix": 2969.2
   },
   {
    "n": 10000,
    "brute_force": 39574711.2,
    "divide": 67487.4,
    "kadane": 12474.1,
    "lowest_prefix": 9789.4
   },
   {
    "n": 30000,
    "brute_force": null,
    "divide": 202873.2,
    "kadane": 37067.7,
    "lowest_prefix": 28996.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide": 680273.2,
    "kadane": 123019.4,
    "lowest_prefix": 96347.1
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Kadane's algorithm",
     "kadaneov-algoritam.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "fold",
     "fold.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ]
   ]
  ]
 ]
};
