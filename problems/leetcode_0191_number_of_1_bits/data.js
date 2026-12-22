// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "/// Svaki bit se pogleda, i nule i jedinice, dok ne ostane ništa.\npub fn hamming_weight(n: i32) -> i32 {\n    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak\n    let mut rest = n as u32;\n    let mut count = 0;\n    while rest != 0 {\n        // poslednji bit je 0 ili 1, pa može pravo u zbir\n        count += rest & 1;\n        rest >>= 1;\n    }\n    count as i32\n}\n",
  "byte_table": "/// Broj se podeli na četiri bajta, i četiri pročitana broja se saberu.\npub fn hamming_weight(n: i32) -> i32 {\n    // računa se pri prevođenju, pa poziv zatiče gotovu tabelu\n    const ONES: [u8; 256] = {\n        let mut table = [0_u8; 256];\n        let mut b = 1;\n        while b < 256 {\n            // bez poslednjeg bita to je b / 2, a on je već izračunat\n            table[b] = table[b / 2] + (b as u8 & 1);\n            b += 1;\n        }\n        table\n    };\n\n    // redosled bajtova nije važan, jer se rezultati samo sabiraju\n    let bytes = n.to_be_bytes();\n    bytes.iter().map(|&b| i32::from(ONES[usize::from(b)])).sum()\n}\n",
  "clear_lowest": "/// Broj krugova je broj jedinica, pa je brojač krugova i odgovor.\npub fn hamming_weight(n: i32) -> i32 {\n    let mut rest = n as u32;\n    let mut count = 0;\n    // uslov je i zaštita: od nule ne sme da se oduzme 1\n    while rest != 0 {\n        // oduzimanje promeni samo deo od najniže jedinice nadesno, a\n        // presek taj deo obriše\n        rest &= rest - 1;\n        count += 1;\n    }\n    count\n}\n",
  "parallel_sums": "/// Broj se gleda kao red malih brojača, i svi se sabiraju odjednom.\npub fn hamming_weight(n: i32) -> i32 {\n    let mut x = n as u32;\n    // par bitova (a, b) vredi 2a + b; kad se oduzme a, ostane a + b\n    x -= (x >> 1) & 0x5555_5555;\n    // susedni parovi se saberu u brojač od četiri bita (najviše 4)\n    x = (x & 0x3333_3333) + ((x >> 2) & 0x3333_3333);\n    // susedne četvorke u brojač od osam bita (najviše 8)\n    x = (x + (x >> 4)) & 0x0F0F_0F0F;\n    // proizvod je x + x<<8 + x<<16 + x<<24, pa se u najvišem bajtu\n    // sastanu sva četiri brojača; ono iznad 32 bita namerno otpada\n    (x.wrapping_mul(0x0101_0101) >> 24) as i32\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "bit_by_bit": 22.85,
    "clear_lowest": 2.62,
    "byte_table": 5.56,
    "parallel_sums": 5.97,
    "library": 5.98
   },
   {
    "n": 2,
    "bit_by_bit": 27.43,
    "clear_lowest": 3.3,
    "byte_table": 5.61,
    "parallel_sums": 6.01,
    "library": 5.97
   },
   {
    "n": 4,
    "bit_by_bit": 31.64,
    "clear_lowest": 4.6,
    "byte_table": 5.62,
    "parallel_sums": 5.95,
    "library": 5.95
   },
   {
    "n": 8,
    "bit_by_bit": 32.18,
    "clear_lowest": 7.2,
    "byte_table": 5.52,
    "parallel_sums": 5.97,
    "library": 5.96
   },
   {
    "n": 12,
    "bit_by_bit": 32.58,
    "clear_lowest": 9.68,
    "byte_table": 5.49,
    "parallel_sums": 5.95,
    "library": 5.97
   },
   {
    "n": 16,
    "bit_by_bit": 31.84,
    "clear_lowest": 12.51,
    "byte_table": 5.48,
    "parallel_sums": 5.95,
    "library": 5.95
   },
   {
    "n": 24,
    "bit_by_bit": 30.61,
    "clear_lowest": 19.61,
    "byte_table": 5.54,
    "parallel_sums": 5.97,
    "library": 5.96
   },
   {
    "n": 31,
    "bit_by_bit": 29.86,
    "clear_lowest": 26.92,
    "byte_table": 5.6,
    "parallel_sums": 5.96,
    "library": 5.96
   }
  ],
  "mixed": [
   {
    "n": 1,
    "bit_by_bit": 22.91,
    "clear_lowest": 2.63,
    "byte_table": 5.56,
    "parallel_sums": 5.98,
    "library": 5.96
   },
   {
    "n": 2,
    "bit_by_bit": 26.85,
    "clear_lowest": 6.35,
    "byte_table": 5.57,
    "parallel_sums": 5.95,
    "library": 5.97
   },
   {
    "n": 4,
    "bit_by_bit": 27.82,
    "clear_lowest": 9.22,
    "byte_table": 5.63,
    "parallel_sums": 5.98,
    "library": 6
   },
   {
    "n": 8,
    "bit_by_bit": 30.72,
    "clear_lowest": 11.93,
    "byte_table": 5.65,
    "parallel_sums": 6.01,
    "library": 5.97
   },
   {
    "n": 12,
    "bit_by_bit": 31.3,
    "clear_lowest": 14.42,
    "byte_table": 5.54,
    "parallel_sums": 5.97,
    "library": 5.98
   },
   {
    "n": 16,
    "bit_by_bit": 31.65,
    "clear_lowest": 16.45,
    "byte_table": 5.55,
    "parallel_sums": 5.97,
    "library": 5.98
   },
   {
    "n": 24,
    "bit_by_bit": 31.32,
    "clear_lowest": 20.42,
    "byte_table": 5.54,
    "parallel_sums": 6,
    "library": 5.97
   },
   {
    "n": 31,
    "bit_by_bit": 31.25,
    "clear_lowest": 23.8,
    "byte_table": 5.55,
    "parallel_sums": 5.97,
    "library": 5.97
   }
  ],
  "low": [
   {
    "n": 1,
    "bit_by_bit": 2.57,
    "clear_lowest": 2.58,
    "byte_table": 5.39,
    "parallel_sums": 5.95,
    "library": 5.94
   },
   {
    "n": 2,
    "bit_by_bit": 3.57,
    "clear_lowest": 3.18,
    "byte_table": 5.38,
    "parallel_sums": 5.92,
    "library": 5.92
   },
   {
    "n": 4,
    "bit_by_bit": 5.11,
    "clear_lowest": 4.42,
    "byte_table": 5.37,
    "parallel_sums": 5.95,
    "library": 5.91
   },
   {
    "n": 8,
    "bit_by_bit": 8.98,
    "clear_lowest": 6.93,
    "byte_table": 5.37,
    "parallel_sums": 5.93,
    "library": 5.93
   },
   {
    "n": 12,
    "bit_by_bit": 12.36,
    "clear_lowest": 9.45,
    "byte_table": 5.38,
    "parallel_sums": 5.92,
    "library": 5.93
   },
   {
    "n": 16,
    "bit_by_bit": 16.1,
    "clear_lowest": 12.8,
    "byte_table": 5.4,
    "parallel_sums": 5.98,
    "library": 5.94
   },
   {
    "n": 24,
    "bit_by_bit": 29.48,
    "clear_lowest": 20.27,
    "byte_table": 5.4,
    "parallel_sums": 5.94,
    "library": 5.93
   },
   {
    "n": 31,
    "bit_by_bit": 31.03,
    "clear_lowest": 26.5,
    "byte_table": 5.53,
    "parallel_sums": 5.95,
    "library": 5.92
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
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "const",
     "const.html"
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
