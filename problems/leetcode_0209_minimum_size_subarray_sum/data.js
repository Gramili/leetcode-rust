// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {\n    let mut best = usize::MAX;\n    for start in 0..nums.len() {\n        let mut sum = 0;\n        for (i, &x) in nums[start..].iter().enumerate() {\n            sum += x;\n            if sum >= target {\n                // Prvi pogodak od ovog početka je i najkraći: svaki duži\n                // deo samo dodaje elemente.\n                best = best.min(i + 1);\n                break;\n            }\n        }\n    }\n    // Cilj nije dostignut ni od jednog početka.\n    if best == usize::MAX { 0 } else { best as i32 }\n}\n",
  "by_length": "pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {\n    // Da li bar jedan deo od `len` uzastopnih brojeva dostiže cilj.\n    let reaches = |len: usize| {\n        let mut sum: i32 = nums[..len].iter().sum();\n        if sum >= target {\n            return true;\n        }\n        // Deo se pomera za jedno mesto: jedan uđe, jedan izađe.\n        for (new, old) in nums[len..].iter().zip(&nums) {\n            sum += new - old;\n            if sum >= target {\n                return true;\n            }\n        }\n        false\n    };\n\n    // Ni ceo niz nije dovoljan.\n    if !reaches(nums.len()) {\n        return 0;\n    }\n    // Uvek važi: `short` ne dostiže cilj, a `long` ga dostiže.\n    let (mut short, mut long) = (0, nums.len());\n    while long - short > 1 {\n        let middle = (short + long) / 2;\n        if reaches(middle) {\n            long = middle;\n        } else {\n            short = middle;\n        }\n    }\n    long as i32\n}\n",
  "prefix_sums": "pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {\n    // sums[i] je zbir prvih i brojeva, pa ih ima za jedan više.\n    let mut sums = Vec::with_capacity(nums.len() + 1);\n    sums.push(0);\n    for x in &nums {\n        sums.push(sums[sums.len() - 1] + x);\n    }\n\n    let mut best = usize::MAX;\n    for start in 0..nums.len() {\n        // Koliki zbir treba na kraju da bi deo od `start` bio dovoljan.\n        let needed = sums[start] + target;\n        let end = sums.partition_point(|&sum| sum < needed);\n        if end == sums.len() {\n            // Ni do kraja niza nije dovoljno, a dalje je samo manje.\n            break;\n        }\n        best = best.min(end - start);\n    }\n    if best == usize::MAX { 0 } else { best as i32 }\n}\n",
  "sliding_window": "pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {\n    // Ni svi zajedno nisu dovoljni.\n    if nums.iter().sum::<i32>() < target {\n        return 0;\n    }\n    // Ceo niz je dovoljan, pa se dalje traži samo nešto kraće od njega.\n    let mut best = nums.len();\n    let (mut left, mut sum) = (0, 0);\n    for (right, &x) in nums.iter().enumerate() {\n        sum += x;\n        // Prozor iste dužine kao najbolji ničemu ne služi: skrati ga.\n        if right + 1 - left == best {\n            sum -= nums[left];\n            left += 1;\n        }\n        // Kraći je od najboljeg, pa je svaki pogodak nov rekord. Skidaj\n        // sleva dok je dovoljno.\n        while sum >= target {\n            best = right + 1 - left;\n            sum -= nums[left];\n            left += 1;\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 10,
    "brute_force": 92.2,
    "by_length": 68.4,
    "prefix_sums": 103.9,
    "sliding_window": 54.6
   },
   {
    "n": 100,
    "brute_force": 3415.8,
    "by_length": 419.8,
    "prefix_sums": 787.6,
    "sliding_window": 220
   },
   {
    "n": 1000,
    "brute_force": 249106.1,
    "by_length": 3697.5,
    "prefix_sums": 10324.4,
    "sliding_window": 1456.4
   },
   {
    "n": 10000,
    "brute_force": 24503217.4,
    "by_length": 45605.2,
    "prefix_sums": 144974.1,
    "sliding_window": 13468.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "by_length": 618470.6,
    "prefix_sums": 1904862.5,
    "sliding_window": 141202.7
   }
  ],
  "short": [
   {
    "n": 10,
    "brute_force": 86.4,
    "by_length": 52.3,
    "prefix_sums": 81.4,
    "sliding_window": 45.8
   },
   {
    "n": 100,
    "brute_force": 1325.9,
    "by_length": 256.2,
    "prefix_sums": 1275.3,
    "sliding_window": 217.9
   },
   {
    "n": 1000,
    "brute_force": 13641.9,
    "by_length": 2244.4,
    "prefix_sums": 19413.2,
    "sliding_window": 1533.2
   },
   {
    "n": 10000,
    "brute_force": 136616.8,
    "by_length": 17133.2,
    "prefix_sums": 279812.4,
    "sliding_window": 14647
   },
   {
    "n": 100000,
    "brute_force": 1362583.7,
    "by_length": 233054.5,
    "prefix_sums": 3566899,
    "sliding_window": 152141.7
   }
  ],
  "never": [
   {
    "n": 10,
    "brute_force": 76.6,
    "by_length": 30.5,
    "prefix_sums": 60.8,
    "sliding_window": 29
   },
   {
    "n": 100,
    "brute_force": 4145,
    "by_length": 51,
    "prefix_sums": 183.2,
    "sliding_window": 43.9
   },
   {
    "n": 1000,
    "brute_force": 339545.4,
    "by_length": 208.5,
    "prefix_sums": 1126.9,
    "sliding_window": 215
   },
   {
    "n": 10000,
    "brute_force": 32640991.4,
    "by_length": 1877.8,
    "prefix_sums": 10541.9,
    "sliding_window": 1831.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "by_length": 18045.7,
    "prefix_sums": 251952,
    "sliding_window": 18563.5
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
     "Sliding window",
     "klizni-prozor.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
