// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn single_number(nums: Vec<i32>) -> i32 {\n    for &x in &nums {\n        // Prolaz kroz ceo niz za svaki broj: odatle n².\n        let count = nums.iter().filter(|&&y| y == x).count();\n        if count == 1 {\n            return x;\n        }\n    }\n    unreachable!(\"zadatak garantuje da usamljen broj postoji\")\n}\n",
  "hash_set": "use std::collections::HashSet;\n\npub fn single_number(nums: Vec<i32>) -> i32 {\n    let mut odd = HashSet::with_capacity(nums.len() / 2 + 1);\n    for x in nums {\n        // `insert` vraća false ako je broj već bio u skupu: to je par.\n        if !odd.insert(x) {\n            odd.remove(&x);\n        }\n    }\n    // Ostaje samo broj koji nema par.\n    odd.into_iter().next().expect(\"usamljen broj postoji\")\n}\n",
  "sorting": "pub fn single_number(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n    // Parovi su na mestima (0, 1), (2, 3), ... sve dok se ne naiđe na\n    // usamljen broj. Od njega dalje se parovi pomere za jedno mesto.\n    for pair in nums.chunks_exact(2) {\n        if pair[0] != pair[1] {\n            return pair[0];\n        }\n    }\n    // Svi parovi su ispravni, pa je usamljen broj poslednji.\n    nums[nums.len() - 1]\n}\n",
  "xor": "pub fn single_number(nums: Vec<i32>) -> i32 {\n    // x ^ x == 0 i x ^ 0 == x, a redosled nije bitan, pa svaki par\n    // nestane ma gde u nizu bila njegova dva člana.\n    nums.iter().fold(0, |acc, &x| acc ^ x)\n}\n"
 },
 "bench": {
  "shuffled": [
   {
    "n": 3,
    "brute_force": 22.1,
    "sorting": 24.7,
    "hash_set": 132,
    "xor": 10.9
   },
   {
    "n": 11,
    "brute_force": 55.6,
    "sorting": 118.5,
    "hash_set": 378,
    "xor": 13.2
   },
   {
    "n": 101,
    "brute_force": 1590.8,
    "sorting": 1039,
    "hash_set": 3242.2,
    "xor": 26.3
   },
   {
    "n": 1001,
    "brute_force": 145922.6,
    "sorting": 13426.9,
    "hash_set": 31997,
    "xor": 161
   },
   {
    "n": 3001,
    "brute_force": 1246140.2,
    "sorting": 44835.9,
    "hash_set": 94702.7,
    "xor": 468.1
   },
   {
    "n": 10001,
    "brute_force": null,
    "sorting": 167052.2,
    "hash_set": 315527.4,
    "xor": 1648
   },
   {
    "n": 30001,
    "brute_force": null,
    "sorting": 550374.5,
    "hash_set": 1020052,
    "xor": 4847.5
   }
  ],
  "adjacent": [
   {
    "n": 3,
    "brute_force": 20.9,
    "sorting": 21.2,
    "hash_set": 131,
    "xor": 10.9
   },
   {
    "n": 11,
    "brute_force": 54.6,
    "sorting": 87.1,
    "hash_set": 374.9,
    "xor": 13.2
   },
   {
    "n": 101,
    "brute_force": 1589.9,
    "sorting": 1022.6,
    "hash_set": 2935.2,
    "xor": 25.9
   },
   {
    "n": 1001,
    "brute_force": 141628.8,
    "sorting": 13349.9,
    "hash_set": 28760.4,
    "xor": 159.5
   },
   {
    "n": 3001,
    "brute_force": 1268216.7,
    "sorting": 44666.7,
    "hash_set": 86873.1,
    "xor": 460.8
   },
   {
    "n": 10001,
    "brute_force": null,
    "sorting": 166658.1,
    "hash_set": 286867.6,
    "xor": 1584.8
   },
   {
    "n": 30001,
    "brute_force": null,
    "sorting": 547144.8,
    "hash_set": 906460.5,
    "xor": 5181.5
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
     "Brute force",
     "gruba-sila.html"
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
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
