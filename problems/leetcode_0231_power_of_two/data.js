// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "clear_lowest": "/// Jedno oduzimanje i jedan presek, isto za svaki broj.\npub fn is_power_of_two(n: i32) -> bool {\n    // oduzimanje promeni sve od najniže jedinice nadesno, pa presek tu\n    // jedinicu obriše; ako posle toga nema ničega, bila je jedina\n    n > 0 && n & (n - 1) == 0\n}\n",
  "divides": "/// Jedno deljenje, isto za svaki broj.\npub fn is_power_of_two(n: i32) -> bool {\n    // 2^30, najveći stepen dvojke koji staje u i32\n    const LARGEST: i32 = 1 << 30;\n    // u proizvodu od 30 dvojki nema drugog prostog činioca, pa ga deli\n    // samo broj koji je i sam proizvod dvojki\n    n > 0 && LARGEST % n == 0\n}\n",
  "halving": "/// Skida činioce 2 jedan po jedan i gleda šta je ostalo.\npub fn is_power_of_two(n: i32) -> bool {\n    // nula je parna i posle svakog deljenja, pa petlja ne bi stala\n    if n <= 0 {\n        return false;\n    }\n    let mut rest = n;\n    while rest % 2 == 0 {\n        rest /= 2;\n    }\n    // ostao je neparan činilac; kod stepena dvojke ga nema, pa je to 1\n    rest == 1\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "halving": 2.78,
    "divides": 9.83,
    "clear_lowest": 2.26,
    "library": 2.25,
    "count_ones": 2.23
   },
   {
    "n": 2,
    "halving": 3.31,
    "divides": 9.72,
    "clear_lowest": 2.24,
    "library": 2.23,
    "count_ones": 2.23
   },
   {
    "n": 4,
    "halving": 4.45,
    "divides": 9.51,
    "clear_lowest": 2.26,
    "library": 2.23,
    "count_ones": 2.23
   },
   {
    "n": 8,
    "halving": 6.92,
    "divides": 9.2,
    "clear_lowest": 2.31,
    "library": 2.23,
    "count_ones": 2.26
   },
   {
    "n": 16,
    "halving": 11.97,
    "divides": 8.88,
    "clear_lowest": 2.25,
    "library": 2.24,
    "count_ones": 2.22
   },
   {
    "n": 24,
    "halving": 16.96,
    "divides": 8.89,
    "clear_lowest": 2.24,
    "library": 2.22,
    "count_ones": 2.22
   },
   {
    "n": 28,
    "halving": 19.44,
    "divides": 8.9,
    "clear_lowest": 2.23,
    "library": 2.22,
    "count_ones": 2.25
   }
  ],
  "mixed": [
   {
    "n": 1,
    "halving": 5.88,
    "divides": 9.35,
    "clear_lowest": 2.24,
    "library": 2.27,
    "count_ones": 2.25
   },
   {
    "n": 2,
    "halving": 7.38,
    "divides": 9.49,
    "clear_lowest": 2.3,
    "library": 2.24,
    "count_ones": 2.25
   },
   {
    "n": 4,
    "halving": 8.74,
    "divides": 9.51,
    "clear_lowest": 2.23,
    "library": 2.29,
    "count_ones": 2.23
   },
   {
    "n": 8,
    "halving": 10.23,
    "divides": 9.46,
    "clear_lowest": 2.27,
    "library": 2.27,
    "count_ones": 2.25
   },
   {
    "n": 16,
    "halving": 12.64,
    "divides": 9.23,
    "clear_lowest": 2.26,
    "library": 2.26,
    "count_ones": 2.23
   },
   {
    "n": 24,
    "halving": 14.93,
    "divides": 9.11,
    "clear_lowest": 2.24,
    "library": 2.27,
    "count_ones": 2.24
   },
   {
    "n": 28,
    "halving": 16.21,
    "divides": 9.08,
    "clear_lowest": 2.27,
    "library": 2.24,
    "count_ones": 2.24
   }
  ],
  "random": [
   {
    "n": 1,
    "halving": 5.95,
    "divides": 8.89,
    "clear_lowest": 2.25,
    "library": 2.22,
    "count_ones": 2.22
   },
   {
    "n": 2,
    "halving": 7.49,
    "divides": 9.35,
    "clear_lowest": 2.22,
    "library": 2.25,
    "count_ones": 2.22
   },
   {
    "n": 4,
    "halving": 8.58,
    "divides": 9.68,
    "clear_lowest": 2.22,
    "library": 2.21,
    "count_ones": 2.22
   },
   {
    "n": 8,
    "halving": 8.92,
    "divides": 9.51,
    "clear_lowest": 2.22,
    "library": 2.22,
    "count_ones": 2.22
   },
   {
    "n": 16,
    "halving": 8.94,
    "divides": 8.9,
    "clear_lowest": 2.22,
    "library": 2.22,
    "count_ones": 2.23
   },
   {
    "n": 24,
    "halving": 8.94,
    "divides": 8.88,
    "clear_lowest": 2.22,
    "library": 2.22,
    "count_ones": 2.22
   },
   {
    "n": 28,
    "halving": 8.93,
    "divides": 8.88,
    "clear_lowest": 2.22,
    "library": 2.25,
    "count_ones": 2.22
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
     "Math",
     "matematika.html"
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
     "const",
     "const.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ]
   ]
  ]
 ]
};
