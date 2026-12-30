// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Vreme O(n²), dodatna memorija O(1).\npub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    // i64: razlika dva broja od 32 bita ume da ne stane u i32\n    let step = |i: usize| i64::from(nums[i + 1]) - i64::from(nums[i]);\n\n    let mut total = 0;\n    for start in 0..nums.len().saturating_sub(2) {\n        // prva razlika određuje koliki svaki sledeći korak mora da bude\n        let wanted = step(start);\n        for end in start + 2..nums.len() {\n            if step(end - 1) != wanted {\n                // ni duži deo sa istim početkom više ne može da valja\n                break;\n            }\n            total += 1;\n        }\n    }\n    total\n}\n",
  "ending_here": "/// Vreme O(n), dodatna memorija O(1).\npub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    let mut ending_here = 0;\n    let mut total = 0;\n    for triple in nums.windows(3) {\n        let [a, b, c] = [triple[0], triple[1], triple[2]].map(i64::from);\n        ending_here = if c - b == b - a {\n            // svi sa prethodnog mesta se produže, i još jedan nov: a, b, c\n            ending_here + 1\n        } else {\n            0\n        };\n        total += ending_here;\n    }\n    total\n}\n",
  "run_lengths": "/// Vreme O(n), dodatna memorija O(1).\npub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {\n    /// Koliko delova ima deonica sa ovoliko jednakih razlika zaredom.\n    fn slices(steps: i32) -> i32 {\n        steps * (steps - 1) / 2\n    }\n\n    let mut total = 0;\n    let mut previous = None; // pre prvog para nema razlike\n    let mut steps = 0;\n    for pair in nums.windows(2) {\n        let step = i64::from(pair[1]) - i64::from(pair[0]);\n        if previous == Some(step) {\n            steps += 1;\n        } else {\n            // deonica je gotova, a nova počinje baš ovom razlikom\n            total += slices(steps);\n            previous = Some(step);\n            steps = 1;\n        }\n    }\n    // poslednju deonicu nije prekinula nijedna razlika\n    total + slices(steps)\n}\n"
 },
 "bench": {
  "runs": [
   {
    "n": 3,
    "brute_force": 20.6,
    "run_lengths": 19,
    "ending_here": 17.3,
    "branchless": 16.9
   },
   {
    "n": 10,
    "brute_force": 78.4,
    "run_lengths": 34,
    "ending_here": 26.4,
    "branchless": 25.8
   },
   {
    "n": 100,
    "brute_force": 1168.8,
    "run_lengths": 271.5,
    "ending_here": 147.7,
    "branchless": 146.2
   },
   {
    "n": 1000,
    "brute_force": 11826.7,
    "run_lengths": 2462,
    "ending_here": 1203.6,
    "branchless": 1184.4
   },
   {
    "n": 5000,
    "brute_force": 58961.5,
    "run_lengths": 12241.3,
    "ending_here": 5799.2,
    "branchless": 5903.8
   }
  ],
  "one": [
   {
    "n": 3,
    "brute_force": 20.5,
    "run_lengths": 18.2,
    "ending_here": 17.3,
    "branchless": 16.9
   },
   {
    "n": 10,
    "brute_force": 55.5,
    "run_lengths": 25.9,
    "ending_here": 26.4,
    "branchless": 25.8
   },
   {
    "n": 100,
    "brute_force": 3770.1,
    "run_lengths": 159.2,
    "ending_here": 147.9,
    "branchless": 145.8
   },
   {
    "n": 1000,
    "brute_force": 320453.8,
    "run_lengths": 1307.1,
    "ending_here": 1181.4,
    "branchless": 1165.2
   },
   {
    "n": 5000,
    "brute_force": 7868728,
    "run_lengths": 6351.2,
    "ending_here": 5726.3,
    "branchless": 5635.3
   }
  ],
  "random": [
   {
    "n": 3,
    "brute_force": 19.8,
    "run_lengths": 19.1,
    "ending_here": 17.3,
    "branchless": 16.9
   },
   {
    "n": 10,
    "brute_force": 31.1,
    "run_lengths": 33.1,
    "ending_here": 26.5,
    "branchless": 25.7
   },
   {
    "n": 100,
    "brute_force": 207,
    "run_lengths": 259.2,
    "ending_here": 147.3,
    "branchless": 144.7
   },
   {
    "n": 1000,
    "brute_force": 1809.7,
    "run_lengths": 2333.4,
    "ending_here": 1177.9,
    "branchless": 1162.3
   },
   {
    "n": 5000,
    "brute_force": 8888.1,
    "run_lengths": 11558.5,
    "ending_here": 5730.5,
    "branchless": 5646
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
     "Arithmetic series",
     "gausov-zbir.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
