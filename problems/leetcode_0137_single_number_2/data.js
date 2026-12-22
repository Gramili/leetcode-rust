// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_count": "pub fn single_number(nums: Vec<i32>) -> i32 {\n    let mut answer = 0_u32;\n    for bit in 0..32 {\n        // Koliko brojeva ima jedinicu na ovom mestu.\n        let ones: u32 = nums.iter().map(|&x| (x as u32 >> bit) & 1).sum();\n        // Trojke daju višekratnik od 3; ostatak je bit traženog broja.\n        answer |= (ones % 3) << bit;\n    }\n    // Bitovi se vraćaju u i32 bez promene, pa i znak dolazi sam.\n    answer as i32\n}\n",
  "hash_map": "use std::collections::HashMap;\n\npub fn single_number(nums: Vec<i32>) -> i32 {\n    let distinct = nums.len() / 3 + 1;\n    let mut counts: HashMap<i32, u32> = HashMap::with_capacity(distinct);\n    for x in nums {\n        *counts.entry(x).or_default() += 1;\n    }\n    // Svi ostali imaju 3; traži se jedini sa 1.\n    counts\n        .into_iter()\n        .find(|&(_, count)| count == 1)\n        .map(|(x, _)| x)\n        .expect(\"usamljen broj postoji\")\n}\n",
  "sorting": "pub fn single_number(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n    // Dok trojke počinju na mestima 0, 3, 6, ..., prvi i poslednji član\n    // trojke su jednaki. Usamljen broj tu pravilnost prvi put pokvari.\n    for triple in nums.chunks_exact(3) {\n        if triple[0] != triple[2] {\n            return triple[0];\n        }\n    }\n    // Sve trojke su ispravne, pa je usamljen broj poslednji.\n    nums[nums.len() - 1]\n}\n",
  "two_bits": "pub fn single_number(nums: Vec<i32>) -> i32 {\n    // Na svakom mestu: (twos, ones) = (0, 0), (0, 1) ili (1, 0) znači\n    // da je jedinica na tom mestu viđena 0, 1 ili 2 puta, po modulu 3.\n    let (mut ones, mut twos) = (0, 0);\n    for x in nums {\n        // Bit ide u `ones` ako ga tamo nije bilo i nije već u `twos`.\n        ones = (ones ^ x) & !twos;\n        // Bit ide u `twos` ako ga nije bilo, a upravo je izašao iz `ones`.\n        twos = (twos ^ x) & !ones;\n    }\n    // Usamljen broj je ostavio svaki svoj bit u stanju 1.\n    ones\n}\n"
 },
 "bench": {
  "shuffled": [
   {
    "n": 4,
    "hash_map": 144.4,
    "sorting": 27.1,
    "bit_count": 128.7,
    "two_bits": 14
   },
   {
    "n": 10,
    "hash_map": 282.1,
    "sorting": 99.2,
    "bit_count": 179.2,
    "two_bits": 22.6
   },
   {
    "n": 100,
    "hash_map": 2379.2,
    "sorting": 1018,
    "bit_count": 645.1,
    "two_bits": 180.3
   },
   {
    "n": 1000,
    "hash_map": 22952.6,
    "sorting": 13430.7,
    "bit_count": 4881.2,
    "two_bits": 1803.1
   },
   {
    "n": 3001,
    "hash_map": 69207.4,
    "sorting": 45073.4,
    "bit_count": 14061.2,
    "two_bits": 5418.7
   },
   {
    "n": 10000,
    "hash_map": 235159.6,
    "sorting": 167645.8,
    "bit_count": 51778.5,
    "two_bits": 18014.5
   },
   {
    "n": 30001,
    "hash_map": 730154.8,
    "sorting": 551177.8,
    "bit_count": 155843.1,
    "two_bits": 53764.2
   }
  ],
  "adjacent": [
   {
    "n": 4,
    "hash_map": 148.8,
    "sorting": 23.1,
    "bit_count": 128.8,
    "two_bits": 14.1
   },
   {
    "n": 10,
    "hash_map": 270.7,
    "sorting": 57,
    "bit_count": 179.4,
    "two_bits": 22.7
   },
   {
    "n": 100,
    "hash_map": 2060.7,
    "sorting": 989.6,
    "bit_count": 645.6,
    "two_bits": 180.6
   },
   {
    "n": 1000,
    "hash_map": 19934.6,
    "sorting": 13274.6,
    "bit_count": 4895.1,
    "two_bits": 1806.7
   },
   {
    "n": 3001,
    "hash_map": 59525.1,
    "sorting": 44643.5,
    "bit_count": 14094.2,
    "two_bits": 5416.3
   },
   {
    "n": 10000,
    "hash_map": 201156.3,
    "sorting": 166339.8,
    "bit_count": 51780.3,
    "two_bits": 18060.3
   },
   {
    "n": 30001,
    "hash_map": 624211,
    "sorting": 548105,
    "bit_count": 156272.1,
    "two_bits": 53613.4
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Counting bits by position",
     "brojanje-bitova-po-mestu.html"
    ],
    [
     "Finite automaton",
     "konacni-automat.html"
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
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "or_default",
     "or-default.html"
    ]
   ]
  ]
 ]
};
