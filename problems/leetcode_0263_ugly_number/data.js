// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "divide_out": "/// Dozvoljeni činioci se uklone, i sve što preostane je nedozvoljeno.\npub fn is_ugly(n: i32) -> bool {\n    if n <= 0 {\n        return false; // nula bi se delila bez kraja\n    }\n    let mut rest = n;\n    for p in [2, 3, 5] {\n        while rest % p == 0 {\n            rest /= p;\n        }\n    }\n    rest == 1\n}\n",
  "factorize": "/// Delioci se probaju redom, do korena onoga što je još ostalo.\npub fn is_ugly(n: i32) -> bool {\n    if n <= 0 {\n        return false; // nula i negativni nisu ružni po definiciji\n    }\n    let mut rest = n;\n    let mut d = 2;\n    // isto što i d · d <= rest, ali proizvod ne može da se prelije\n    while d <= rest / d {\n        while rest % d == 0 {\n            if d > 5 {\n                return false; // pronađen je nedozvoljen činilac\n            }\n            rest /= d;\n        }\n        d += 1;\n    }\n    // ostatak je 1 ili poslednji prost činilac, najveći od svih\n    rest <= 5\n}\n",
  "one_remainder": "/// Dvojke skida pomeranje, a trojke i petice proveri jedno deljenje.\npub fn is_ugly(n: i32) -> bool {\n    // najviše trojki i najviše petica koje jedan i32 može da ima\n    const ALL: i64 = 3_i64.pow(19) * 5_i64.pow(13);\n\n    if n <= 0 {\n        return false; // nula nema poslednju jedinicu, a delila bi nulom\n    }\n    let odd = n >> n.trailing_zeros();\n    // više od polovine neparnih otpada ovde, bez pravog deljenja\n    if odd % 3 != 0 && odd % 5 != 0 {\n        return odd == 1;\n    }\n    ALL % i64::from(odd) == 0\n}\n"
 },
 "bench": {
  "ugly": [
   {
    "n": 5,
    "factorize": 56.36,
    "divide_out": 12.11,
    "one_remainder": 17.56,
    "shift_loop": 15.11,
    "only_divide": 13.91
   },
   {
    "n": 10,
    "factorize": 98.24,
    "divide_out": 16.3,
    "one_remainder": 16.46,
    "shift_loop": 20.3,
    "only_divide": 14.15
   },
   {
    "n": 15,
    "factorize": 135.9,
    "divide_out": 21.27,
    "one_remainder": 15.62,
    "shift_loop": 25.15,
    "only_divide": 13.84
   },
   {
    "n": 20,
    "factorize": 174.86,
    "divide_out": 27.23,
    "one_remainder": 15.29,
    "shift_loop": 29.72,
    "only_divide": 14.06
   },
   {
    "n": 25,
    "factorize": 213.84,
    "divide_out": 31.81,
    "one_remainder": 14.93,
    "shift_loop": 33.64,
    "only_divide": 13.53
   },
   {
    "n": 31,
    "factorize": 262.87,
    "divide_out": 35.33,
    "one_remainder": 14.51,
    "shift_loop": 38.88,
    "only_divide": 14.33
   }
  ],
  "random": [
   {
    "n": 5,
    "factorize": 49.54,
    "divide_out": 12.54,
    "one_remainder": 12.1,
    "shift_loop": 10.65,
    "only_divide": 14.34
   },
   {
    "n": 10,
    "factorize": 95.7,
    "divide_out": 14.42,
    "one_remainder": 12.69,
    "shift_loop": 10.05,
    "only_divide": 14.16
   },
   {
    "n": 15,
    "factorize": 235.3,
    "divide_out": 14.48,
    "one_remainder": 12.46,
    "shift_loop": 10.02,
    "only_divide": 13.7
   },
   {
    "n": 20,
    "factorize": 811.07,
    "divide_out": 14.35,
    "one_remainder": 12.38,
    "shift_loop": 10.03,
    "only_divide": 13.5
   },
   {
    "n": 25,
    "factorize": 3352.45,
    "divide_out": 14.29,
    "one_remainder": 12.21,
    "shift_loop": 9.89,
    "only_divide": 13.13
   },
   {
    "n": 31,
    "factorize": 19014.94,
    "divide_out": 14.28,
    "one_remainder": 11.88,
    "shift_loop": 9.99,
    "only_divide": 12.69
   }
  ],
  "prime": [
   {
    "n": 5,
    "factorize": 29.88,
    "divide_out": 4.03,
    "one_remainder": 4.21,
    "shift_loop": 3.89,
    "only_divide": 14.46
   },
   {
    "n": 10,
    "factorize": 117.23,
    "divide_out": 4.01,
    "one_remainder": 4.22,
    "shift_loop": 3.91,
    "only_divide": 14.11
   },
   {
    "n": 15,
    "factorize": 641.88,
    "divide_out": 4.11,
    "one_remainder": 4.21,
    "shift_loop": 3.93,
    "only_divide": 13.68
   },
   {
    "n": 20,
    "factorize": 3349.77,
    "divide_out": 4,
    "one_remainder": 4.19,
    "shift_loop": 3.87,
    "only_divide": 13.3
   },
   {
    "n": 25,
    "factorize": 18731.04,
    "divide_out": 4.02,
    "one_remainder": 4.2,
    "shift_loop": 3.88,
    "only_divide": 13.07
   },
   {
    "n": 31,
    "factorize": 149081.17,
    "divide_out": 4.05,
    "one_remainder": 4.19,
    "shift_loop": 3.89,
    "only_divide": 12.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
    ],
    [
     "Smooth numbers",
     "glatki-brojevi.html"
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
     "Trial division",
     "probno-deljenje.html"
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
