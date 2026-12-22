// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn my_sqrt(x: i32) -> i32 {\n    // Koren najvećeg i32 je 46340, pa veći odgovor ne postoji. Kvadrat\n    // svake sredine zato staje u i32, i veći tip nije potreban.\n    const LARGEST: i32 = 46_340;\n\n    // Odgovor je u delu [low, high], i oba kraja su uključena.\n    let (mut low, mut high) = (0, LARGEST.min(x));\n\n    while low < high {\n        // Zaokruženo naviše. Kad ostanu dva broja, sredina mora da bude\n        // veći. Inače se low = middle ne bi pomerio, i petlja bi stala.\n        let middle = high - (high - low) / 2;\n\n        if middle * middle <= x {\n            // Sredina je dobra, ali možda postoji i veći: ona ostaje.\n            low = middle;\n        } else {\n            // Sredina je prevelika i sigurno nije odgovor: ispada.\n            high = middle - 1;\n        }\n    }\n\n    low\n}\n",
  "bit_by_bit": "pub fn my_sqrt(x: i32) -> i32 {\n    // Deo broja x koji još nije pokriven kvadratom dosadašnjeg korena.\n    let mut rest = x;\n    // Dosadašnji koren, pomeren ulevo tako da odgovara mestu u kvadratu.\n    let mut root = 0;\n\n    // Bitovi korena od 2^15 do 2^0. U kvadratu oni vrede 4^15 do 4^0,\n    // pa se uvek pomera za dva mesta.\n    for place in (0..16).rev() {\n        let bit = 1 << (2 * place);\n        // Za toliko kvadrat poraste ako se ovaj bit korena uključi:\n        // (r + b)^2 - r^2 = 2rb + b^2.\n        let growth = root + bit;\n\n        // Korak se radi na oba načina, a bira se bez skoka: ishodi su\n        // nasumični, pa bi procesor svaki drugi put pogrešno pogodio.\n        let fits = rest >= growth;\n        rest -= if fits { growth } else { 0 };\n        root = (root >> 1) + if fits { bit } else { 0 };\n    }\n\n    // Posle poslednjeg kruga je pomeranje potrošeno: ostaje sam koren.\n    root\n}\n",
  "linear": "pub fn my_sqrt(x: i32) -> i32 {\n    // Za najveći i32 je koren 46340, a kvadrat sledećeg broja više ne\n    // staje u i32. Zato se računa u i64.\n    let x = i64::from(x);\n    let mut root = 0;\n\n    // Pita se za sledeći broj, a ne za trenutni. Tako root uvek ostaje\n    // najveći za koji je već potvrđeno da njegov kvadrat nije veći od x.\n    while (root + 1) * (root + 1) <= x {\n        root += 1;\n    }\n\n    // Najviše 46340, pa pretvaranje nazad ništa ne gubi.\n    root as i32\n}\n",
  "newton": "pub fn my_sqrt(x: i32) -> i32 {\n    // Nula nema najviši bit, pa ilog2 za nju ne postoji.\n    if x == 0 {\n        return 0;\n    }\n\n    // Binarni zapis sa 2k ili 2k - 1 cifara ima broj manji od 4^k. Koren\n    // je zato manji od 2^k, ali ne i od njegove polovine.\n    let k = (x.ilog2() + 1).div_ceil(2);\n\n    // Prvi Njutnov korak, od pretpostavke 2^k. Deljenje stepenom dvojke\n    // je pomeranje, pa ovaj korak skoro ništa ne košta.\n    let mut root = ((1 << k) + (x >> k)) / 2;\n\n    // Ako je root prevelik, x / root je premalo, i koren je između njih.\n    // Prosek je mnogo bliži od oba: tačnih cifara je svaki put duplo\n    // više. Za 31 bit su tri koraka uvek dovoljna, pa uslova nema.\n    for _ in 0..3 {\n        root = (root + x / root) / 2;\n    }\n\n    // Zaokruživanje ume da ostavi broj za jedan veći. Kvadrat 46341 ne\n    // staje u i32, pa se proverava u i64.\n    let wide = i64::from(root);\n    root - i32::from(wide * wide > i64::from(x))\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "linear": 2.6,
    "binary_search": 4.3,
    "bit_by_bit": 22.8,
    "newton": 16
   },
   {
    "n": 10,
    "linear": 5.4,
    "binary_search": 15.4,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 100,
    "linear": 10.7,
    "binary_search": 30.8,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 1000,
    "linear": 24.3,
    "binary_search": 42.8,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 10000,
    "linear": 61.6,
    "binary_search": 58,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 100000,
    "linear": 179.6,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 17
   },
   {
    "n": 1000000,
    "linear": 556.7,
    "binary_search": 70.1,
    "bit_by_bit": 22.8,
    "newton": 17
   },
   {
    "n": 10000000,
    "linear": 1751.3,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 100000000,
    "linear": 5499.4,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 2147483647,
    "linear": 25921.9,
    "binary_search": 70.2,
    "bit_by_bit": 22.9,
    "newton": 17
   }
  ],
  "square": [
   {
    "n": 1,
    "linear": 2.1,
    "binary_search": 2.4,
    "bit_by_bit": 22.8,
    "newton": 2.4
   },
   {
    "n": 10,
    "linear": 4.9,
    "binary_search": 11.6,
    "bit_by_bit": 22.8,
    "newton": 16.5
   },
   {
    "n": 100,
    "linear": 10,
    "binary_search": 30.5,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 1000,
    "linear": 23.6,
    "binary_search": 43,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 10000,
    "linear": 60.9,
    "binary_search": 58,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 100000,
    "linear": 179,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 1000000,
    "linear": 556.1,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 10000000,
    "linear": 1750.7,
    "binary_search": 70.2,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 100000000,
    "linear": 5499.2,
    "binary_search": 70.3,
    "bit_by_bit": 22.8,
    "newton": 16.9
   },
   {
    "n": 2147483647,
    "linear": 25772.2,
    "binary_search": 70.1,
    "bit_by_bit": 22.8,
    "newton": 16.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Branchless search",
     "pretraga-bez-grananja.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Newton's method",
     "njutnova-metoda.html"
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
     "i64::from",
     "i64-from.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "rev",
     "rev.html"
    ]
   ]
  ]
 ]
};
