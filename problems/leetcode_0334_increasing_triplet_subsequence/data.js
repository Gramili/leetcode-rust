// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_middle": "/// Trojka postoji tačno kad postoji broj koji može da joj bude sredina.\npub fn increasing_triplet(nums: Vec<i32>) -> bool {\n    nums.iter().enumerate().any(|(j, &middle)| {\n        // desno se gleda samo ako levo ima manjeg\n        nums[..j].iter().any(|&x| x < middle) && nums[j + 1..].iter().any(|&x| x > middle)\n    })\n}\n",
  "largest_after": "/// Za sredinu je dovoljno znati najmanji levo i najveći desno.\npub fn increasing_triplet(nums: Vec<i32>) -> bool {\n    // largest_after[i] je najveći broj strogo desno od mesta i\n    let mut largest_after = vec![i32::MIN; nums.len()];\n    for i in (1..nums.len()).rev() {\n        largest_after[i - 1] = largest_after[i].max(nums[i]);\n    }\n    let mut smallest = i32::MAX;\n    for (&middle, &largest) in nums.iter().zip(&largest_after) {\n        // smallest je najmanji broj levo od sredine\n        if smallest < middle && middle < largest {\n            return true;\n        }\n        smallest = smallest.min(middle);\n    }\n    false\n}\n",
  "two_bounds": "/// Broj veći od kraja nekog rastućeg para završava trojku.\npub fn increasing_triplet(nums: Vec<i32>) -> bool {\n    let mut first = i32::MAX;\n    let mut second = i32::MAX;\n    for x in nums {\n        if x > second {\n            return true;\n        }\n        if x > first {\n            // levo stoji manji, pa je x kraj para, i to manji nego dosad\n            second = x;\n        } else {\n            // second ostaje: broj manji od njega i dalje stoji levo\n            first = x;\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "falling": [
   {
    "n": 10,
    "every_middle": 59.9,
    "largest_after": 53.3,
    "two_bounds": 23.8,
    "two_arrays": 77.3,
    "tails": 47.9
   },
   {
    "n": 100,
    "every_middle": 3265.2,
    "largest_after": 354.5,
    "two_bounds": 139,
    "two_arrays": 708.9,
    "tails": 220.6
   },
   {
    "n": 1000,
    "every_middle": 322409.2,
    "largest_after": 3982.9,
    "two_bounds": 1254.6,
    "two_arrays": 6970.2,
    "tails": 1682.3
   },
   {
    "n": 10000,
    "every_middle": 31436927.4,
    "largest_after": 34125.9,
    "two_bounds": 10813.9,
    "two_arrays": 60247.7,
    "tails": 14363
   },
   {
    "n": 100000,
    "every_middle": null,
    "largest_after": 488924.7,
    "two_bounds": 108179,
    "two_arrays": 803327,
    "tails": 143360.5
   },
   {
    "n": 500000,
    "every_middle": null,
    "largest_after": 2355386,
    "two_bounds": 542791.7,
    "two_arrays": 4231126,
    "tails": 723855.2
   }
  ],
  "mixed": [
   {
    "n": 10,
    "every_middle": 89.2,
    "largest_after": 78.5,
    "two_bounds": 25.6,
    "two_arrays": 105.6,
    "tails": 82.6
   },
   {
    "n": 100,
    "every_middle": 3614,
    "largest_after": 637.5,
    "two_bounds": 130.5,
    "two_arrays": 909.5,
    "tails": 610.5
   },
   {
    "n": 1000,
    "every_middle": 284309.9,
    "largest_after": 6412.9,
    "two_bounds": 1107.8,
    "two_arrays": 9309.7,
    "tails": 5827
   },
   {
    "n": 10000,
    "every_middle": 27400900.5,
    "largest_after": 63592.9,
    "two_bounds": 10681.6,
    "two_arrays": 91216.9,
    "tails": 58333.2
   },
   {
    "n": 100000,
    "every_middle": null,
    "largest_after": 673502,
    "two_bounds": 107217.9,
    "two_arrays": 907787.2,
    "tails": 572297.8
   },
   {
    "n": 500000,
    "every_middle": null,
    "largest_after": 3788285,
    "two_bounds": 529359.3,
    "two_arrays": 5618664,
    "tails": 2814954
   }
  ],
  "random": [
   {
    "n": 10,
    "every_middle": 45.2,
    "largest_after": 58.8,
    "two_bounds": 34.5,
    "two_arrays": 87,
    "tails": 63.3
   },
   {
    "n": 100,
    "every_middle": 45.8,
    "largest_after": 273.8,
    "two_bounds": 35.1,
    "two_arrays": 513.3,
    "tails": 66.9
   },
   {
    "n": 1000,
    "every_middle": 59.8,
    "largest_after": 2524.6,
    "two_bounds": 46.9,
    "two_arrays": 5013.7,
    "tails": 79.6
   },
   {
    "n": 10000,
    "every_middle": 161.8,
    "largest_after": 24785.5,
    "two_bounds": 146.4,
    "two_arrays": 49759.5,
    "tails": 182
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
     "Subsequence and subarray",
     "podniz.html"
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Longest increasing subsequence",
     "najduzi-rastuci-podniz.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
