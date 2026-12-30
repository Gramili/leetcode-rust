// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "/// Zadatak 461, ponovljen za svaki par brojeva.\npub fn total_hamming_distance(nums: Vec<i32>) -> i32 {\n    let mut total = 0;\n    for (i, x) in nums.iter().enumerate() {\n        // samo brojevi iza x, da se nijedan par ne uzme dvaput\n        for y in &nums[i + 1..] {\n            total += (x ^ y).count_ones() as i32;\n        }\n    }\n    total\n}\n",
  "bit_counts": "/// Umesto parova brojeva broji parove bitova na istom mestu.\npub fn total_hamming_distance(nums: Vec<i32>) -> i32 {\n    let n = nums.len() as i32;\n    let mut total = 0;\n    // brojevi su do 10^9, a to je manje od 2^30\n    for place in 0..30 {\n        let ones: i32 = nums.iter().map(|x| (x >> place) & 1).sum();\n        // svaka jedinica se razlikuje od svake nule, i ni od čega drugog\n        total += ones * (n - ones);\n    }\n    total\n}\n",
  "packed_counts": "/// Isti brojevi jedinica, ali se niz prolazi 8 puta umesto 30.\npub fn total_hamming_distance(nums: Vec<i32>) -> i32 {\n    // po jedan bit u svakom od četiri bajta\n    const LANES: i32 = 0x0101_0101;\n    let mut ones = [0; 32];\n    // brojač od osam bita staje do 255, pa grupa ne sme da bude veća\n    for group in nums.chunks(255) {\n        for place in 0..8 {\n            // mesta place, place + 8, place + 16 i place + 24 zajedno\n            let sums = group\n                .iter()\n                .fold(0_i32, |all, x| all.wrapping_add((x >> place) & LANES));\n            // svaki bajt zbira je broj jedinica na svom mestu\n            for (lane, count) in sums.to_le_bytes().into_iter().enumerate() {\n                ones[place + 8 * lane] += i32::from(count);\n            }\n        }\n    }\n    let n = nums.len() as i32;\n    ones.iter().map(|ones| ones * (n - ones)).sum()\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 2,
    "all_pairs": 24.2,
    "bit_counts": 81.7,
    "packed_counts": 68.3,
    "one_pass": 73.2
   },
   {
    "n": 4,
    "all_pairs": 40.9,
    "bit_counts": 116.7,
    "packed_counts": 75.4,
    "one_pass": 75.9
   },
   {
    "n": 10,
    "all_pairs": 114.4,
    "bit_counts": 137.6,
    "packed_counts": 83.8,
    "one_pass": 122
   },
   {
    "n": 30,
    "all_pairs": 530.3,
    "bit_counts": 261.8,
    "packed_counts": 100.8,
    "one_pass": 172.9
   },
   {
    "n": 100,
    "all_pairs": 4222,
    "bit_counts": 504.1,
    "packed_counts": 164.4,
    "one_pass": 385.4
   },
   {
    "n": 1000,
    "all_pairs": 352463.2,
    "bit_counts": 3921.7,
    "packed_counts": 1228.5,
    "one_pass": 3344.3
   },
   {
    "n": 10000,
    "all_pairs": 34068616.2,
    "bit_counts": 42514.5,
    "packed_counts": 13652.7,
    "one_pass": 34302
   }
  ],
  "small": [
   {
    "n": 2,
    "all_pairs": 25.9,
    "bit_counts": 79.2,
    "packed_counts": 65.7,
    "one_pass": 70.4
   },
   {
    "n": 4,
    "all_pairs": 39.5,
    "bit_counts": 112.3,
    "packed_counts": 72.9,
    "one_pass": 73.1
   },
   {
    "n": 10,
    "all_pairs": 110.5,
    "bit_counts": 132.8,
    "packed_counts": 82,
    "one_pass": 118.4
   },
   {
    "n": 30,
    "all_pairs": 533.7,
    "bit_counts": 255.8,
    "packed_counts": 100.7,
    "one_pass": 172.7
   },
   {
    "n": 100,
    "all_pairs": 4097,
    "bit_counts": 500.2,
    "packed_counts": 164.4,
    "one_pass": 385.6
   },
   {
    "n": 1000,
    "all_pairs": 349556.5,
    "bit_counts": 3906.4,
    "packed_counts": 1233.9,
    "one_pass": 3345.5
   },
   {
    "n": 10000,
    "all_pairs": 34075697.8,
    "bit_counts": 42935.3,
    "packed_counts": 13745.4,
    "one_pass": 34157.7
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
     "Hamming distance",
     "hamingovo-rastojanje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting bits by position",
     "brojanje-bitova-po-mestu.html"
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
     "Binary representation",
     "binarni-zapis.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "from_be_bytes and to_be_bytes",
     "from-be-bytes-i-to-be-bytes.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
