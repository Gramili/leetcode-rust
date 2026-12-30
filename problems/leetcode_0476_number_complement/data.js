// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "/// Staje kad u broju više nema cifara, pa vodeće nule ne dira.\npub fn find_complement(num: i32) -> i32 {\n    let mut rest = num;\n    let mut result = 0;\n    let mut place = 0;\n    loop {\n        // poslednja cifra ostatka, okrenuta: 1 - 0 = 1, a 1 - 1 = 0\n        result |= (1 - (rest & 1)) << place;\n        rest >>= 1;\n        place += 1;\n        // Uslov je na kraju, jer i broj 0 ima jednu cifru.\n        if rest == 0 {\n            return result;\n        }\n    }\n}\n",
  "highest_bit": "/// Okreće samo cifre zapisa, od najviše jedinice nadole.\npub fn find_complement(num: i32) -> i32 {\n    // Koliko nula stoji ispred zapisa. `| 1` je zbog broja 0: on ima jednu\n    // cifru, a ovako je nula najviše 31, pa je i pomeranje dozvoljeno.\n    let empty = (num | 1).leading_zeros();\n    // sve jedinice, pa sleva uđe toliko nula\n    let mask = u32::MAX >> empty;\n    // XOR sa jedinicom okreće bit, a sa nulom ga ostavlja\n    num ^ mask as i32\n}\n",
  "smeared_mask": "/// Posle k-tog koraka je popunjeno 2ᵏ mesta od najviše jedinice nadole.\npub fn find_complement(num: i32) -> i32 {\n    // `| 1` menja masku samo za broj 0, koji ima jednu cifru\n    let mut mask = num | 1;\n    mask |= mask >> 1; // dva mesta\n    mask |= mask >> 2; // četiri\n    mask |= mask >> 4; // osam\n    mask |= mask >> 8; // šesnaest\n    mask |= mask >> 16; // sva 32\n    // XOR sa jedinicom okreće bit, a sa nulom ga ostavlja\n    num ^ mask\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "bit_by_bit": 2.84,
    "smeared_mask": 6.27,
    "highest_bit": 3.64
   },
   {
    "n": 2,
    "bit_by_bit": 4.27,
    "smeared_mask": 6.27,
    "highest_bit": 3.17
   },
   {
    "n": 4,
    "bit_by_bit": 6.24,
    "smeared_mask": 5.43,
    "highest_bit": 3.15
   },
   {
    "n": 8,
    "bit_by_bit": 11.37,
    "smeared_mask": 5.56,
    "highest_bit": 3.21
   },
   {
    "n": 16,
    "bit_by_bit": 22.11,
    "smeared_mask": 5.65,
    "highest_bit": 3.23
   },
   {
    "n": 24,
    "bit_by_bit": 31.88,
    "smeared_mask": 5.43,
    "highest_bit": 3.14
   },
   {
    "n": 31,
    "bit_by_bit": 39.52,
    "smeared_mask": 5.43,
    "highest_bit": 3.17
   }
  ],
  "mixed": [
   {
    "n": 1,
    "bit_by_bit": 2.52,
    "smeared_mask": 5.47,
    "highest_bit": 3.14
   },
   {
    "n": 2,
    "bit_by_bit": 5.93,
    "smeared_mask": 5.46,
    "highest_bit": 3.15
   },
   {
    "n": 4,
    "bit_by_bit": 8.76,
    "smeared_mask": 5.43,
    "highest_bit": 3.14
   },
   {
    "n": 8,
    "bit_by_bit": 12.09,
    "smeared_mask": 5.43,
    "highest_bit": 3.15
   },
   {
    "n": 16,
    "bit_by_bit": 17.44,
    "smeared_mask": 5.49,
    "highest_bit": 3.19
   },
   {
    "n": 24,
    "bit_by_bit": 22.28,
    "smeared_mask": 5.55,
    "highest_bit": 3.17
   },
   {
    "n": 31,
    "bit_by_bit": 26.95,
    "smeared_mask": 5.43,
    "highest_bit": 3.19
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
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
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ]
   ]
  ]
 ]
};
