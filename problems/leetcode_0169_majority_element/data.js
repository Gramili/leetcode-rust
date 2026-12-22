// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_vote": "pub fn majority_element(nums: Vec<i32>) -> i32 {\n    let half = nums.len() / 2;\n    let mut answer = 0u32;\n    for bit in 0..32 {\n        // Koliko brojeva ima jedinicu na ovom mestu.\n        let ones = nums.iter().filter(|&&x| (x as u32 >> bit) & 1 == 1).count();\n        if ones > half {\n            answer |= 1 << bit;\n        }\n    }\n    answer as i32\n}\n",
  "boyer_moore": "pub fn majority_element(nums: Vec<i32>) -> i32 {\n    let mut candidate = nums[0];\n    let mut votes = 0u32;\n    for x in nums {\n        // Bez glasova kandidat je prvi naredni element.\n        if votes == 0 {\n            candidate = x;\n        }\n        // Isti dodaje glas, različit jedan poništi.\n        if x == candidate {\n            votes += 1;\n        } else {\n            votes -= 1;\n        }\n    }\n    candidate\n}\n",
  "brute_force": "pub fn majority_element(nums: Vec<i32>) -> i32 {\n    let half = nums.len() / 2;\n    for &candidate in &nums {\n        // Ceo niz se čita iznova za svakog kandidata.\n        let count = nums.iter().filter(|&&x| x == candidate).count();\n        if count > half {\n            return candidate;\n        }\n    }\n    unreachable!(\"zadatak garantuje da većinski element postoji\")\n}\n",
  "hash_count": "use std::collections::HashMap;\n\npub fn majority_element(nums: Vec<i32>) -> i32 {\n    let half = nums.len() / 2;\n    let mut counts: HashMap<i32, usize> = HashMap::with_capacity(nums.len());\n    for &x in &nums {\n        let count = counts.entry(x).or_default();\n        *count += 1;\n        // Prvi koji pređe polovinu je jedini koji to može.\n        if *count > half {\n            return x;\n        }\n    }\n    unreachable!(\"zadatak garantuje da većinski element postoji\")\n}\n",
  "sort_middle": "pub fn majority_element(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n    // Blok od više od n/2 jednakih mora da prekrije sredinu.\n    nums[nums.len() / 2]\n}\n"
 },
 "bench": {
  "scattered": [
   {
    "n": 10,
    "brute_force": 21.6,
    "hash_count": 216.7,
    "sort_middle": 68,
    "bit_vote": 178.9,
    "boyer_moore": 27
   },
   {
    "n": 30,
    "brute_force": 35,
    "hash_count": 823.8,
    "sort_middle": 169.9,
    "bit_vote": 367.9,
    "boyer_moore": 55.3
   },
   {
    "n": 100,
    "brute_force": 71.4,
    "hash_count": 2586.6,
    "sort_middle": 559.6,
    "bit_vote": 1001.2,
    "boyer_moore": 141
   },
   {
    "n": 300,
    "brute_force": 186.4,
    "hash_count": 8326.5,
    "sort_middle": 1756.7,
    "bit_vote": 3012.1,
    "boyer_moore": 362.7
   },
   {
    "n": 1000,
    "brute_force": 539.6,
    "hash_count": 29372.3,
    "sort_middle": 6574.3,
    "bit_vote": 9728.1,
    "boyer_moore": 1081.2
   },
   {
    "n": 3000,
    "brute_force": 1553.6,
    "hash_count": 79361.4,
    "sort_middle": 21780.3,
    "bit_vote": 28185.7,
    "boyer_moore": 3065
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_count": 265880.4,
    "sort_middle": 79216.8,
    "bit_vote": 93338.3,
    "boyer_moore": 9847.5
   },
   {
    "n": 50000,
    "brute_force": null,
    "hash_count": 1346753.5,
    "sort_middle": 444424.8,
    "bit_vote": 467844,
    "boyer_moore": 46891.3
   }
  ],
  "heavy": [
   {
    "n": 10,
    "brute_force": 14.3,
    "hash_count": 128.9,
    "sort_middle": 14.3,
    "bit_vote": 181.9,
    "boyer_moore": 19.2
   },
   {
    "n": 30,
    "brute_force": 21.1,
    "hash_count": 303,
    "sort_middle": 142.4,
    "bit_vote": 369.6,
    "boyer_moore": 38
   },
   {
    "n": 100,
    "brute_force": 41.3,
    "hash_count": 892.7,
    "sort_middle": 301.3,
    "bit_vote": 1005.7,
    "boyer_moore": 102.4
   },
   {
    "n": 300,
    "brute_force": 112,
    "hash_count": 2531.7,
    "sort_middle": 740,
    "bit_vote": 3280.6,
    "boyer_moore": 300.6
   },
   {
    "n": 1000,
    "brute_force": 331.4,
    "hash_count": 8336.8,
    "sort_middle": 2615.5,
    "bit_vote": 9569.1,
    "boyer_moore": 971.4
   },
   {
    "n": 3000,
    "brute_force": 962.8,
    "hash_count": 25014.2,
    "sort_middle": 7944.9,
    "bit_vote": 28615.6,
    "boyer_moore": 2883
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_count": 83456.2,
    "sort_middle": 27368,
    "bit_vote": 94115.2,
    "boyer_moore": 9653.3
   },
   {
    "n": 50000,
    "brute_force": null,
    "hash_count": 711787.5,
    "sort_middle": 146140.6,
    "bit_vote": 469101,
    "boyer_moore": 46931.1
   }
  ],
  "late": [
   {
    "n": 10,
    "brute_force": 33.2,
    "hash_count": 197.4,
    "sort_middle": 42.5,
    "bit_vote": 178.8,
    "boyer_moore": 18.9
   },
   {
    "n": 30,
    "brute_force": 174.2,
    "hash_count": 513,
    "sort_middle": 146.3,
    "bit_vote": 366.6,
    "boyer_moore": 36.3
   },
   {
    "n": 100,
    "brute_force": 1403.5,
    "hash_count": 1632.9,
    "sort_middle": 525.7,
    "bit_vote": 1001.6,
    "boyer_moore": 96.9
   },
   {
    "n": 300,
    "brute_force": 12389.6,
    "hash_count": 4697.7,
    "sort_middle": 1716.9,
    "bit_vote": 3011.3,
    "boyer_moore": 289.3
   },
   {
    "n": 1000,
    "brute_force": 123280.1,
    "hash_count": 15546.4,
    "sort_middle": 6440.3,
    "bit_vote": 9619.3,
    "boyer_moore": 938.2
   },
   {
    "n": 3000,
    "brute_force": 1121121.3,
    "hash_count": 47202,
    "sort_middle": 21470.2,
    "bit_vote": 28590.6,
    "boyer_moore": 2907.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "hash_count": 167209.2,
    "sort_middle": 82150.1,
    "bit_vote": 94569.2,
    "boyer_moore": 9382.6
   },
   {
    "n": 50000,
    "brute_force": null,
    "hash_count": 1110317,
    "sort_middle": 445716.7,
    "bit_vote": 467040.7,
    "boyer_moore": 45502.5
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "Boyer-Moore voting",
     "bojer-murovo-glasanje.html"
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
     "Counting bits by position",
     "brojanje-bitova-po-mestu.html"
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
     "HashMap",
     "hashmap.html"
    ],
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
