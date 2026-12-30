// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "/// Staje čim su ostaci jednaki, jer dalje nema razlike.\npub fn hamming_distance(x: i32, y: i32) -> i32 {\n    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak\n    let (mut x, mut y) = (x as u32, y as u32);\n    let mut count = 0;\n    while x != y {\n        // poredi se samo mesto koje je trenutno poslednje\n        if x & 1 != y & 1 {\n            count += 1;\n        }\n        // oba broja idu zajedno, inače bi se poredila različita mesta\n        x >>= 1;\n        y >>= 1;\n    }\n    count\n}\n",
  "xor_clear_lowest": "/// Broj krugova je broj razlika, a ne broj bitova.\npub fn hamming_distance(x: i32, y: i32) -> i32 {\n    // isti bitovi daju 0, različiti 1\n    let mut diff = x ^ y;\n    let mut count = 0;\n    while diff != 0 {\n        // oduzimanje menja samo deo od najniže jedinice nadesno, a\n        // presek taj deo obriše\n        diff &= diff - 1;\n        count += 1;\n    }\n    count\n}\n",
  "xor_count_ones": "/// Bez petlje i bez grananja: isto vreme za svaki par brojeva.\npub fn hamming_distance(x: i32, y: i32) -> i32 {\n    // count_ones vraća u32, a zadatak traži i32; rezultat je najviše 32\n    (x ^ y).count_ones() as i32\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "bit_by_bit": 18.66,
    "xor_clear_lowest": 1.88,
    "xor_count_ones": 5.25,
    "popcnt": 2.15
   },
   {
    "n": 2,
    "bit_by_bit": 22.56,
    "xor_clear_lowest": 2.42,
    "xor_count_ones": 5.21,
    "popcnt": 2.15
   },
   {
    "n": 4,
    "bit_by_bit": 25.56,
    "xor_clear_lowest": 3.47,
    "xor_count_ones": 5.2,
    "popcnt": 2.15
   },
   {
    "n": 8,
    "bit_by_bit": 26.73,
    "xor_clear_lowest": 5.57,
    "xor_count_ones": 5.19,
    "popcnt": 2.17
   },
   {
    "n": 12,
    "bit_by_bit": 26.57,
    "xor_clear_lowest": 7.99,
    "xor_count_ones": 5.19,
    "popcnt": 2.15
   },
   {
    "n": 16,
    "bit_by_bit": 26.04,
    "xor_clear_lowest": 10.76,
    "xor_count_ones": 5.23,
    "popcnt": 2.15
   },
   {
    "n": 24,
    "bit_by_bit": 24.29,
    "xor_clear_lowest": 16.73,
    "xor_count_ones": 5.2,
    "popcnt": 2.15
   },
   {
    "n": 31,
    "bit_by_bit": 22.88,
    "xor_clear_lowest": 22.27,
    "xor_count_ones": 5.2,
    "popcnt": 2.15
   }
  ],
  "mixed": [
   {
    "n": 1,
    "bit_by_bit": 12.72,
    "xor_clear_lowest": 4.69,
    "xor_count_ones": 5.2,
    "popcnt": 2.18
   },
   {
    "n": 2,
    "bit_by_bit": 19.2,
    "xor_clear_lowest": 7.12,
    "xor_count_ones": 5.31,
    "popcnt": 2.15
   },
   {
    "n": 4,
    "bit_by_bit": 19.71,
    "xor_clear_lowest": 7.66,
    "xor_count_ones": 6.18,
    "popcnt": 2.19
   },
   {
    "n": 8,
    "bit_by_bit": 23.01,
    "xor_clear_lowest": 9.82,
    "xor_count_ones": 5.19,
    "popcnt": 2.15
   },
   {
    "n": 12,
    "bit_by_bit": 24.85,
    "xor_clear_lowest": 11.89,
    "xor_count_ones": 5.22,
    "popcnt": 2.15
   },
   {
    "n": 16,
    "bit_by_bit": 25.06,
    "xor_clear_lowest": 13.5,
    "xor_count_ones": 5.2,
    "popcnt": 2.16
   },
   {
    "n": 24,
    "bit_by_bit": 25.58,
    "xor_clear_lowest": 16.71,
    "xor_count_ones": 5.19,
    "popcnt": 2.15
   },
   {
    "n": 31,
    "bit_by_bit": 25.85,
    "xor_clear_lowest": 19.56,
    "xor_count_ones": 5.2,
    "popcnt": 2.15
   }
  ],
  "low": [
   {
    "n": 1,
    "bit_by_bit": 1.88,
    "xor_clear_lowest": 1.87,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 2,
    "bit_by_bit": 2.41,
    "xor_clear_lowest": 2.4,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 4,
    "bit_by_bit": 3.65,
    "xor_clear_lowest": 3.46,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 8,
    "bit_by_bit": 6.65,
    "xor_clear_lowest": 5.6,
    "xor_count_ones": 5.19,
    "popcnt": 2.17
   },
   {
    "n": 12,
    "bit_by_bit": 9.43,
    "xor_clear_lowest": 7.99,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 16,
    "bit_by_bit": 12.28,
    "xor_clear_lowest": 10.72,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 24,
    "bit_by_bit": 17.93,
    "xor_clear_lowest": 16.68,
    "xor_count_ones": 5.19,
    "popcnt": 2.14
   },
   {
    "n": 31,
    "bit_by_bit": 24.88,
    "xor_clear_lowest": 22.87,
    "xor_count_ones": 5.26,
    "popcnt": 2.28
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary representation",
     "binarni-zapis.html"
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
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
