// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dividing": "/// Skida činioce 4 jedan po jedan i gleda šta je ostalo.\npub fn is_power_of_four(n: i32) -> bool {\n    // nula je deljiva i posle svakog deljenja, pa petlja ne bi stala\n    if n <= 0 {\n        return false;\n    }\n    let mut rest = n;\n    while rest % 4 == 0 {\n        rest /= 4;\n    }\n    // ostao je činilac bez četvorki; kod stepena četvorke to je 1\n    rest == 1\n}\n",
  "even_place": "/// Jedan presek proveri oba uslova odjednom.\npub fn is_power_of_four(n: i32) -> bool {\n    // jedinice na mestima 1, 3, 5, ... 31; na mestima 0, 2, ... 30 su nule\n    const ODD_PLACES: i32 = !0x5555_5555;\n    // n - 1 ima jedinicu na mestu svake jedinice iz n, osim najniže; uz\n    // neparna mesta, ovo su sva mesta na kojima n ne sme da ima jedinicu\n    n > 0 && n & ((n - 1) | ODD_PLACES) == 0\n}\n",
  "remainder": "/// Jedna jedinica u zapisu, i ostatak 1 pri deljenju sa 3.\npub fn is_power_of_four(n: i32) -> bool {\n    // presek briše najnižu jedinicu; nula znači da je bila jedina\n    let one_bit = n > 0 && n & (n - 1) == 0;\n    // 4 = 3 + 1, pa svako množenje sa 4 ostatak ostavi na 1; stepeni\n    // dvojke koji nisu stepeni četvorke imaju još jednu dvojku: ostatak 2\n    one_bit && n % 3 == 1\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "dividing": 3.17,
    "remainder": 4.89,
    "even_place": 3.01,
    "library": 3.61,
    "candidate": 3.63,
    "two_masks": 4.04
   },
   {
    "n": 2,
    "dividing": 3.79,
    "remainder": 4.89,
    "even_place": 3.01,
    "library": 3.61,
    "candidate": 3.65,
    "two_masks": 4.06
   },
   {
    "n": 4,
    "dividing": 5.05,
    "remainder": 4.9,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.65,
    "two_masks": 4.05
   },
   {
    "n": 8,
    "dividing": 7.54,
    "remainder": 4.88,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.64,
    "two_masks": 4.04
   },
   {
    "n": 12,
    "dividing": 10.13,
    "remainder": 4.89,
    "even_place": 3.01,
    "library": 3.62,
    "candidate": 3.65,
    "two_masks": 4.07
   },
   {
    "n": 14,
    "dividing": 11.32,
    "remainder": 4.91,
    "even_place": 3.02,
    "library": 3.6,
    "candidate": 3.63,
    "two_masks": 4.05
   }
  ],
  "mixed": [
   {
    "n": 1,
    "dividing": 6.06,
    "remainder": 4.9,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.64,
    "two_masks": 4.05
   },
   {
    "n": 2,
    "dividing": 7.54,
    "remainder": 4.9,
    "even_place": 3.03,
    "library": 3.61,
    "candidate": 3.65,
    "two_masks": 4.08
   },
   {
    "n": 4,
    "dividing": 9.06,
    "remainder": 4.92,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.64,
    "two_masks": 4.04
   },
   {
    "n": 8,
    "dividing": 10.56,
    "remainder": 4.9,
    "even_place": 3.01,
    "library": 3.61,
    "candidate": 3.65,
    "two_masks": 4.13
   },
   {
    "n": 12,
    "dividing": 11.97,
    "remainder": 4.92,
    "even_place": 3.02,
    "library": 3.62,
    "candidate": 3.65,
    "two_masks": 4.05
   },
   {
    "n": 14,
    "dividing": 12.55,
    "remainder": 4.88,
    "even_place": 3.02,
    "library": 3.61,
    "candidate": 3.64,
    "two_masks": 4.05
   }
  ],
  "random": [
   {
    "n": 1,
    "dividing": 4.33,
    "remainder": 4.89,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.65,
    "two_masks": 4.04
   },
   {
    "n": 2,
    "dividing": 4.73,
    "remainder": 5.03,
    "even_place": 3.01,
    "library": 3.61,
    "candidate": 3.64,
    "two_masks": 4.94
   },
   {
    "n": 4,
    "dividing": 4.83,
    "remainder": 3.09,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 3.65,
    "two_masks": 3.09
   },
   {
    "n": 8,
    "dividing": 4.86,
    "remainder": 2.86,
    "even_place": 3.02,
    "library": 3.61,
    "candidate": 3.69,
    "two_masks": 2.86
   },
   {
    "n": 12,
    "dividing": 4.84,
    "remainder": 2.88,
    "even_place": 3.03,
    "library": 3.61,
    "candidate": 3.64,
    "two_masks": 2.85
   },
   {
    "n": 14,
    "dividing": 4.86,
    "remainder": 2.86,
    "even_place": 3.03,
    "library": 3.61,
    "candidate": 3.65,
    "two_masks": 2.85
   }
  ],
  "signed": [
   {
    "n": 1,
    "dividing": 7.41,
    "remainder": 6.7,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 5.97,
    "two_masks": 6.51
   },
   {
    "n": 2,
    "dividing": 8.14,
    "remainder": 6.69,
    "even_place": 3.01,
    "library": 3.6,
    "candidate": 5.99,
    "two_masks": 6.48
   },
   {
    "n": 4,
    "dividing": 8.86,
    "remainder": 6.68,
    "even_place": 3.02,
    "library": 3.6,
    "candidate": 5.99,
    "two_masks": 6.49
   },
   {
    "n": 8,
    "dividing": 9.63,
    "remainder": 6.69,
    "even_place": 3.02,
    "library": 3.6,
    "candidate": 5.98,
    "two_masks": 6.58
   },
   {
    "n": 12,
    "dividing": 10.5,
    "remainder": 6.8,
    "even_place": 3.05,
    "library": 3.6,
    "candidate": 5.99,
    "two_masks": 6.53
   },
   {
    "n": 14,
    "dividing": 10.7,
    "remainder": 6.73,
    "even_place": 3.02,
    "library": 3.6,
    "candidate": 5.97,
    "two_masks": 6.48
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
    ],
    [
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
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
