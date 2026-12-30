// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "branchless": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    let (mut run, mut best) = (0, 0);\n    for x in nums {\n        // -1 su sve jedinice u zapisu, pa & ostavlja run + 1 kakav jeste.\n        // -0 su sve nule, pa & daje 0.\n        run = (run + 1) & -x;\n        best = best.max(run);\n    }\n    best\n}\n",
  "brute_force": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    let mut best = 0;\n    for start in 0..nums.len() {\n        // Koliko jedinica stoji zaredom počev od ovog mesta.\n        let run = nums[start..].iter().take_while(|&&x| x == 1).count();\n        best = best.max(run);\n    }\n    best as i32\n}\n",
  "counter": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    let (mut run, mut best) = (0, 0);\n    for x in nums {\n        if x == 1 {\n            run += 1;\n        } else {\n            // Niz jedinica je prekinut. Tek sada se zna koliki je bio.\n            best = best.max(run);\n            run = 0;\n        }\n    }\n    // Poslednji niz ne mora da ima nulu iza sebe.\n    best.max(run)\n}\n",
  "jump": "pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {\n    let (mut start, mut best) = (0, 0);\n    // Prozor ima best + 1 mesto. Samo ako je ceo od jedinica, rekord pada.\n    while start + best < nums.len() {\n        let window = &nums[start..=start + best];\n        if let Some(zero) = window.iter().rposition(|&x| x == 0) {\n            // Svaki dug niz koji počinje pre ove nule bi je sadržao.\n            start += zero + 1;\n        } else {\n            best += 1;\n            // Isti početak: niz se produžava dokle ide.\n            while nums.get(start + best) == Some(&1) {\n                best += 1;\n            }\n            // Na mestu start + best je nula ili kraj.\n            start += best + 1;\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 62.3,
    "counter": 25.5,
    "branchless": 21.9,
    "jump": 48.3,
    "split": 57.8
   },
   {
    "n": 100,
    "brute_force": 501.9,
    "counter": 166.7,
    "branchless": 120.1,
    "jump": 241.2,
    "split": 422.9
   },
   {
    "n": 1000,
    "brute_force": 5079.9,
    "counter": 1579.4,
    "branchless": 1066.5,
    "jump": 1414.3,
    "split": 3965.8
   },
   {
    "n": 10000,
    "brute_force": 47643.4,
    "counter": 14262.8,
    "branchless": 10331.5,
    "jump": 10221.1,
    "split": 39359
   },
   {
    "n": 100000,
    "brute_force": 453981.1,
    "counter": 120736.4,
    "branchless": 87300.9,
    "jump": 74361.9,
    "split": 441183.2
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 61.7,
    "counter": 26.8,
    "branchless": 21.9,
    "jump": 24,
    "split": 20.8
   },
   {
    "n": 100,
    "brute_force": 2619.8,
    "counter": 144.8,
    "branchless": 98.8,
    "jump": 109.3,
    "split": 94.2
   },
   {
    "n": 1000,
    "brute_force": 56659.4,
    "counter": 1234,
    "branchless": 836.3,
    "jump": 557,
    "split": 666.2
   },
   {
    "n": 10000,
    "brute_force": 608273.7,
    "counter": 12147.4,
    "branchless": 8185.9,
    "jump": 2667.6,
    "split": 6345
   },
   {
    "n": 100000,
    "brute_force": 6129598,
    "counter": 120801.3,
    "branchless": 80910.5,
    "jump": 15016.4,
    "split": 62380.8
   }
  ],
  "short": [
   {
    "n": 10,
    "brute_force": 43.2,
    "counter": 25.5,
    "branchless": 21.9,
    "jump": 34.5,
    "split": 37.9
   },
   {
    "n": 100,
    "brute_force": 299.4,
    "counter": 145.3,
    "branchless": 99,
    "jump": 228.2,
    "split": 241
   },
   {
    "n": 1000,
    "brute_force": 2746.4,
    "counter": 1236,
    "branchless": 838.3,
    "jump": 2035.9,
    "split": 2148.4
   },
   {
    "n": 10000,
    "brute_force": 27248.8,
    "counter": 12142.9,
    "branchless": 8195.9,
    "jump": 20145.4,
    "split": 21199
   },
   {
    "n": 100000,
    "brute_force": 271930.1,
    "counter": 120600,
    "branchless": 80937.6,
    "jump": 200376,
    "split": 211550.5
   }
  ],
  "ones": [
   {
    "n": 10,
    "brute_force": 52.3,
    "counter": 25.6,
    "branchless": 21.9,
    "jump": 23.3,
    "split": 19.8
   },
   {
    "n": 100,
    "brute_force": 3426.7,
    "counter": 145.2,
    "branchless": 102.7,
    "jump": 113.7,
    "split": 83.4
   },
   {
    "n": 1000,
    "brute_force": 272734.9,
    "counter": 1241.3,
    "branchless": 853.6,
    "jump": 908.2,
    "split": 579.3
   },
   {
    "n": 10000,
    "brute_force": 26490624.4,
    "counter": 12628.4,
    "branchless": 8245.8,
    "jump": 8763.9,
    "split": 5778.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "counter": 122085,
    "branchless": 81076.1,
    "jump": 86372.5,
    "split": 54821.2
   }
  ],
  "zeros": [
   {
    "n": 10,
    "brute_force": 24.7,
    "counter": 25.6,
    "branchless": 21.9,
    "jump": 29.6,
    "split": 29.4
   },
   {
    "n": 100,
    "brute_force": 127.8,
    "counter": 145.3,
    "branchless": 99.1,
    "jump": 220.6,
    "split": 162.7
   },
   {
    "n": 1000,
    "brute_force": 1097.2,
    "counter": 1235.2,
    "branchless": 836.1,
    "jump": 1971.5,
    "split": 1371.3
   },
   {
    "n": 10000,
    "brute_force": 10807.7,
    "counter": 12140.8,
    "branchless": 8185.9,
    "jump": 19466.8,
    "split": 13678
   },
   {
    "n": 100000,
    "brute_force": 106930.8,
    "counter": 120769.6,
    "branchless": 82771.6,
    "jump": 194761.6,
    "split": 134244.8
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "if let",
     "if-let.html"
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
     "take_while",
     "take-while.html"
    ]
   ]
  ]
 ]
};
