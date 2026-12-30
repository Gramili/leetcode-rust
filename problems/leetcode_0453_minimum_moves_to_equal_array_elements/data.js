// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "simulate": "pub fn min_moves(nums: Vec<i32>) -> i32 {\n    // Na kraju su svi jednaki najmanjem uvećanom za broj poteza, a to ne\n    // mora da stane u i32.\n    let mut nums: Vec<i64> = nums.into_iter().map(i64::from).collect();\n    let mut moves = 0;\n    loop {\n        // Mesto najvećeg i vrednost najmanjeg, u jednom prolazu.\n        let (mut top, mut low) = (0, nums[0]);\n        for (i, &x) in nums.iter().enumerate() {\n            if x > nums[top] {\n                top = i;\n            }\n            low = low.min(x);\n        }\n        if nums[top] == low {\n            return moves;\n        }\n        // Potez: najveći stoji, a svi ostali mu se primiču.\n        for (i, x) in nums.iter_mut().enumerate() {\n            *x += i64::from(i != top);\n        }\n        moves += 1;\n    }\n}\n",
  "sorted_steps": "pub fn min_moves(nums: Vec<i32>) -> i32 {\n    let mut nums = nums;\n    nums.sort_unstable();\n    let mut moves = 0;\n    for i in 1..nums.len() {\n        // Visina stepenika. Nije veća od odgovora, pa staje u i32.\n        let step = nums[i] - nums[i - 1];\n        // Skidaju ga svi brojevi od mesta i do kraja, svaki posebno.\n        moves += step * (nums.len() - i) as i32;\n    }\n    moves\n}\n",
  "sum_minus_min": "pub fn min_moves(nums: Vec<i32>) -> i32 {\n    let n = nums.len() as i32;\n    let (mut sum, mut min) = (0_i32, i32::MAX);\n    for x in nums {\n        // Zbir ide i do 10^14 i sme da se prelije: kad odgovor staje u\n        // 32 bita, tih 32 bita su na kraju tačna.\n        sum = sum.wrapping_add(x);\n        min = min.min(x);\n    }\n    // Svaki broj se spušta do najmanjeg: zbir svih x - min.\n    sum.wrapping_sub(n.wrapping_mul(min))\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "simulate": 106607.5,
    "sorted_steps": 113.2,
    "sum_minus_min": 23.6,
    "two_passes": 26.4,
    "wide_sum": 25.6
   },
   {
    "n": 100,
    "simulate": 9369214.1,
    "sorted_steps": 1086.9,
    "sum_minus_min": 78.8,
    "two_passes": 94.9,
    "wide_sum": 106.4
   },
   {
    "n": 1000,
    "simulate": null,
    "sorted_steps": 14047.4,
    "sum_minus_min": 521.3,
    "two_passes": 652,
    "wide_sum": 800.6
   },
   {
    "n": 10000,
    "simulate": null,
    "sorted_steps": 166612.1,
    "sum_minus_min": 4853.2,
    "two_passes": 6167.4,
    "wide_sum": 7743.8
   },
   {
    "n": 100000,
    "simulate": null,
    "sorted_steps": 1224536.7,
    "sum_minus_min": 30777.8,
    "two_passes": 49730.3,
    "wide_sum": 58693.3
   }
  ],
  "sorted": [
   {
    "n": 10,
    "simulate": 109625.1,
    "sorted_steps": 30.9,
    "sum_minus_min": 23.6,
    "two_passes": 26.4,
    "wide_sum": 25.6
   },
   {
    "n": 100,
    "simulate": 10010458.3,
    "sorted_steps": 146.4,
    "sum_minus_min": 60.5,
    "two_passes": 76,
    "wide_sum": 86.7
   },
   {
    "n": 1000,
    "simulate": null,
    "sorted_steps": 1134.4,
    "sum_minus_min": 357.8,
    "two_passes": 487.9,
    "wide_sum": 623.5
   },
   {
    "n": 10000,
    "simulate": null,
    "sorted_steps": 10875,
    "sum_minus_min": 3169.6,
    "two_passes": 4535.6,
    "wide_sum": 5976.5
   },
   {
    "n": 100000,
    "simulate": null,
    "sorted_steps": 108667.6,
    "sum_minus_min": 30734.3,
    "two_passes": 49595.2,
    "wide_sum": 59200.6
   }
  ],
  "close": [
   {
    "n": 10,
    "simulate": 352.6,
    "sorted_steps": 102,
    "sum_minus_min": 23.6,
    "two_passes": 26.4,
    "wide_sum": 25.7
   },
   {
    "n": 100,
    "simulate": 19316.3,
    "sorted_steps": 639,
    "sum_minus_min": 59.8,
    "two_passes": 75.5,
    "wide_sum": 86.6
   },
   {
    "n": 1000,
    "simulate": 1759808.5,
    "sorted_steps": 3766.4,
    "sum_minus_min": 356.3,
    "two_passes": 485.8,
    "wide_sum": 625.2
   },
   {
    "n": 10000,
    "simulate": null,
    "sorted_steps": 34697.8,
    "sum_minus_min": 3177.4,
    "two_passes": 4482.3,
    "wide_sum": 5932.8
   },
   {
    "n": 100000,
    "simulate": null,
    "sorted_steps": 344028.9,
    "sum_minus_min": 30989.3,
    "two_passes": 49728,
    "wide_sum": 58756.4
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
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Simulation",
     "simulacija.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
