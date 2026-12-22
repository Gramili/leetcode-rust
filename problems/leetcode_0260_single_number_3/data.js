// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_set": "use std::collections::HashSet;\n\npub fn single_number(nums: Vec<i32>) -> Vec<i32> {\n    let mut odd = HashSet::with_capacity(nums.len() / 2 + 1);\n    for x in nums {\n        // `insert` vraća false ako je broj već bio u skupu: to je par.\n        if !odd.insert(x) {\n            odd.remove(&x);\n        }\n    }\n    // Ostala su samo dva broja bez para, u bilo kom redosledu.\n    odd.into_iter().collect()\n}\n",
  "sorting": "pub fn single_number(mut nums: Vec<i32>) -> Vec<i32> {\n    nums.sort_unstable();\n\n    let mut singles = Vec::with_capacity(2);\n    let mut i = 0;\n    while i < nums.len() {\n        // `get` na kraju niza vraća None, pa poslednji broj nema para.\n        if nums.get(i + 1) == Some(&nums[i]) {\n            i += 2;\n        } else {\n            singles.push(nums[i]);\n            i += 1;\n        }\n    }\n    singles\n}\n",
  "xor_split": "pub fn single_number(nums: Vec<i32>) -> Vec<i32> {\n    // Parovi se ponište, pa ostaje a ^ b: jedinice su tamo gde se\n    // dva tražena broja razlikuju.\n    let diff = nums.iter().fold(0, |acc, &x| acc ^ x);\n\n    // Samo najniža od tih jedinica. Obično -diff bi za i32::MIN\n    // izašlo iz opsega.\n    let bit = diff & diff.wrapping_neg();\n\n    // Članovi para imaju isti bit, pa su uvek na istoj strani. Od dva\n    // tražena je ovde tačno jedan.\n    let mut a = 0;\n    for &x in &nums {\n        if x & bit != 0 {\n            a ^= x;\n        }\n    }\n\n    // (a ^ b) ^ a == b, pa druga strana ne mora ni da se sabira.\n    vec![a, diff ^ a]\n}\n"
 },
 "bench": {
  "shuffled": [
   {
    "n": 2,
    "hash_set": 105.8,
    "sorting": 42.5,
    "xor_split": 35
   },
   {
    "n": 10,
    "hash_set": 316.2,
    "sorting": 127.6,
    "xor_split": 37.8
   },
   {
    "n": 100,
    "hash_set": 2743.3,
    "sorting": 922.7,
    "xor_split": 63.7
   },
   {
    "n": 1000,
    "hash_set": 27073.8,
    "sorting": 11458.5,
    "xor_split": 304.2
   },
   {
    "n": 10000,
    "hash_set": 274804.2,
    "sorting": 141286.6,
    "xor_split": 2875.3
   },
   {
    "n": 30000,
    "hash_set": 876395.5,
    "sorting": 464375.3,
    "xor_split": 9331.6
   }
  ],
  "sorted": [
   {
    "n": 2,
    "hash_set": 105.2,
    "sorting": 35.6,
    "xor_split": 32.8
   },
   {
    "n": 10,
    "hash_set": 315.8,
    "sorting": 56.1,
    "xor_split": 35.4
   },
   {
    "n": 100,
    "hash_set": 2501.4,
    "sorting": 160.3,
    "xor_split": 65
   },
   {
    "n": 1000,
    "hash_set": 24382,
    "sorting": 1036.9,
    "xor_split": 312.4
   },
   {
    "n": 10000,
    "hash_set": 239986.2,
    "sorting": 9724.7,
    "xor_split": 2889.4
   },
   {
    "n": 30000,
    "hash_set": 802227.8,
    "sorting": 28763.3,
    "xor_split": 8963.7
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "XOR",
     "xor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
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
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
