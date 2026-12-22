// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "greedy_swap": "/// O(n), u mestu.\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    for i in 1..nums.len() {\n        let (a, b) = (nums[i - 1], nums[i]);\n        // Na neparnom mestu je vrh, na parnom dolina.\n        (nums[i - 1], nums[i]) = if i % 2 == 1 {\n            (a.min(b), a.max(b))\n        } else {\n            (a.max(b), a.min(b))\n        };\n    }\n}\n",
  "median_split": "/// O(n), uz kopiju niza.\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    let mut parts = nums.clone();\n    let half = nums.len().div_ceil(2);\n    // Prvih half su manji ili jednaki svima ostalima; red nije važan.\n    parts.select_nth_unstable(half - 1);\n    let (small, large) = parts.split_at(half);\n\n    for (slot, &x) in nums.iter_mut().step_by(2).zip(small) {\n        *slot = x;\n    }\n    for (slot, &x) in nums.iter_mut().skip(1).step_by(2).zip(large) {\n        *slot = x;\n    }\n}\n",
  "sort_and_swap": "/// O(n log n), u mestu.\npub fn wiggle_sort(nums: &mut Vec<i32>) {\n    nums.sort_unstable();\n    // Prvi ostaje, a iz svakog sledećeg para veći dolazi napred.\n    for pair in nums[1..].chunks_exact_mut(2) {\n        pair.swap(0, 1);\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "sort_and_swap": 81.8,
    "median_split": 111.7,
    "greedy_swap": 13.8,
    "branchy": 42.4,
    "peaks": 36.4
   },
   {
    "n": 100,
    "sort_and_swap": 847.6,
    "median_split": 460.7,
    "greedy_swap": 122.5,
    "branchy": 357.7,
    "peaks": 368.2
   },
   {
    "n": 1000,
    "sort_and_swap": 11672.2,
    "median_split": 2943.4,
    "greedy_swap": 1153.1,
    "branchy": 3546.2,
    "peaks": 3280.1
   },
   {
    "n": 10000,
    "sort_and_swap": 143472.6,
    "median_split": 25916.2,
    "greedy_swap": 11441.8,
    "branchy": 35143.2,
    "peaks": 32634.5
   },
   {
    "n": 50000,
    "sort_and_swap": 811498.5,
    "median_split": 154352.1,
    "greedy_swap": 57066.6,
    "branchy": 175894.3,
    "peaks": 163308.8
   },
   {
    "n": 100000,
    "sort_and_swap": 1665389,
    "median_split": 355746.2,
    "greedy_swap": 114040.1,
    "branchy": 353969.7,
    "peaks": 325647.1
   }
  ],
  "sorted": [
   {
    "n": 10,
    "sort_and_swap": 13.5,
    "median_split": 46,
    "greedy_swap": 13.9,
    "branchy": 12.1,
    "peaks": 13.9
   },
   {
    "n": 100,
    "sort_and_swap": 83.8,
    "median_split": 333,
    "greedy_swap": 124.6,
    "branchy": 109.1,
    "peaks": 118.2
   },
   {
    "n": 1000,
    "sort_and_swap": 685.5,
    "median_split": 2686.8,
    "greedy_swap": 1155.4,
    "branchy": 1276,
    "peaks": 1216.1
   },
   {
    "n": 10000,
    "sort_and_swap": 6823,
    "median_split": 25053,
    "greedy_swap": 11434.8,
    "branchy": 23557.4,
    "peaks": 21166
   },
   {
    "n": 50000,
    "sort_and_swap": 34587.1,
    "median_split": 126584,
    "greedy_swap": 57206.2,
    "branchy": 79538,
    "peaks": 115667.6
   },
   {
    "n": 100000,
    "sort_and_swap": 73000.5,
    "median_split": 355381.6,
    "greedy_swap": 114898.7,
    "branchy": 134152.4,
    "peaks": 172511.2
   }
  ],
  "done": [
   {
    "n": 10,
    "sort_and_swap": 69.6,
    "median_split": 97,
    "greedy_swap": 13.8,
    "branchy": 12.4,
    "peaks": 23.6
   },
   {
    "n": 100,
    "sort_and_swap": 841,
    "median_split": 463.7,
    "greedy_swap": 122.4,
    "branchy": 114.7,
    "peaks": 207.1
   },
   {
    "n": 1000,
    "sort_and_swap": 11466.9,
    "median_split": 2883.9,
    "greedy_swap": 1165.5,
    "branchy": 1078,
    "peaks": 1984.1
   },
   {
    "n": 10000,
    "sort_and_swap": 144124.4,
    "median_split": 28054.5,
    "greedy_swap": 11415.4,
    "branchy": 10657.2,
    "peaks": 19622.3
   },
   {
    "n": 50000,
    "sort_and_swap": 806836.8,
    "median_split": 142383.6,
    "greedy_swap": 57481.8,
    "branchy": 53600.6,
    "peaks": 98161.5
   },
   {
    "n": 100000,
    "sort_and_swap": 1661303,
    "median_split": 361457.3,
    "greedy_swap": 114037.4,
    "branchy": 106657,
    "peaks": 195965.2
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "split_at",
     "split-at.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
