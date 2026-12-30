// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn arrange_coins(n: i32) -> i32 {\n    // 65535 punih redova je najviše za i32: već 65536 ih traži previše.\n    const MOST: i32 = 65_535;\n\n    // k redova traži 1 + 2 + ... + k novčića. Proizvod ide u i64, jer\n    // već za k = 46341 ne staje u i32, iako njegova polovina staje.\n    let coins = |k: i32| i64::from(k) * i64::from(k + 1) / 2;\n\n    // Uvek važi: `low` redova staje, a više od `high` ne staje.\n    let (mut low, mut high) = (1, MOST.min(n));\n    while low < high {\n        // Naviše, inače bi se za dva susedna broja petlja zaglavila.\n        let middle = low + (high - low + 1) / 2;\n        if coins(middle) <= i64::from(n) {\n            // Staje: možda staje i više, pa sredina ostaje u igri.\n            low = middle;\n        } else {\n            high = middle - 1;\n        }\n    }\n    low\n}\n",
  "formula": "pub fn arrange_coins(n: i32) -> i32 {\n    // Pretvaranje dolazi pre množenja: 8n ne staje u i32 već za n preko\n    // 268 miliona. U f64 je 8n + 1 potpuno tačan broj.\n    let odd_square = 8.0 * f64::from(n) + 1.0;\n\n    // Za tačno k punih redova je ovo (2k + 1)², i koren je ceo broj. Kad\n    // fali jedan novčić, koren je manji za bar 0,00003, a f64 tu razlikuje\n    // i sto hiljada puta manje. Zato popravka posle računa nije potrebna.\n    let root = odd_square.sqrt();\n\n    // `as i32` odseca decimale, dakle broji samo pune redove.\n    ((root - 1.0) / 2.0) as i32\n}\n",
  "newton": "pub fn arrange_coins(n: i32) -> i32 {\n    // k redova staje kad je k · (k + 1) <= 2n. U u64 sve staje sa rezervom.\n    let twice = 2 * u64::from(n.unsigned_abs());\n\n    // Polazak mora da bude iznad odgovora. Broj sa b binarnih cifara je\n    // manji od 2^b, pa mu je koren najviše 2^(b/2), zaokruženo naviše.\n    let mut rows = 1_u64 << (twice.ilog2() + 1).div_ceil(2);\n\n    loop {\n        // Tangenta na k² + k - 2n seče nulu na (k² + 2n) / (2k + 1).\n        let next = (rows * rows + twice) / (2 * rows + 1);\n        // Odozgo se samo silazi. Prvi put kad se ne siđe, to je odgovor.\n        if next >= rows {\n            return rows as i32;\n        }\n        rows = next;\n    }\n}\n",
  "rows": "pub fn arrange_coins(n: i32) -> i32 {\n    let mut left = n;\n    let mut row = 1;\n\n    // Red broj `row` traži tačno `row` novčića. Poredi se pre oduzimanja,\n    // pa `left` nikad ne postane negativan.\n    while left >= row {\n        left -= row;\n        row += 1;\n    }\n\n    // Na redu broj `row` je zapelo; pun je onaj pre njega.\n    row - 1\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "rows": 2.2,
    "binary_search": 2.8,
    "newton": 12.6,
    "formula": 15.3,
    "isqrt": 4,
    "bisect_all": 73.3
   },
   {
    "n": 10,
    "rows": 6.5,
    "binary_search": 20.5,
    "newton": 22.2,
    "formula": 15.3,
    "isqrt": 4,
    "bisect_all": 78.6
   },
   {
    "n": 100,
    "rows": 16.1,
    "binary_search": 36.3,
    "newton": 25.7,
    "formula": 15.3,
    "isqrt": 13.9,
    "bisect_all": 78.6
   },
   {
    "n": 1000,
    "rows": 40.9,
    "binary_search": 56.3,
    "newton": 28.1,
    "formula": 15.3,
    "isqrt": 13.9,
    "bisect_all": 78.5
   },
   {
    "n": 10000,
    "rows": 115.8,
    "binary_search": 78.1,
    "newton": 31.9,
    "formula": 15.3,
    "isqrt": 18.6,
    "bisect_all": 78.5
   },
   {
    "n": 100000,
    "rows": 356.9,
    "binary_search": 94.9,
    "newton": 30.8,
    "formula": 15.3,
    "isqrt": 22.5,
    "bisect_all": 78.5
   },
   {
    "n": 1000000,
    "rows": 1127.6,
    "binary_search": 106.1,
    "newton": 26.8,
    "formula": 15.3,
    "isqrt": 22.5,
    "bisect_all": 78.6
   },
   {
    "n": 10000000,
    "rows": 3589.9,
    "binary_search": 111.6,
    "newton": 38.3,
    "formula": 15.3,
    "isqrt": 22.5,
    "bisect_all": 78.5
   },
   {
    "n": 100000000,
    "rows": 11221.4,
    "binary_search": 119.9,
    "newton": 25.7,
    "formula": 15.3,
    "isqrt": 22.6,
    "bisect_all": 78.5
   },
   {
    "n": 2147483647,
    "rows": 53081.5,
    "binary_search": 126.3,
    "newton": 47.3,
    "formula": 15.3,
    "isqrt": 39.1,
    "bisect_all": 78.5
   }
  ],
  "edge": [
   {
    "n": 1,
    "rows": 2.5,
    "binary_search": 2.8,
    "newton": 12.6,
    "formula": 15.3,
    "isqrt": 4,
    "bisect_all": 73.4
   },
   {
    "n": 10,
    "rows": 7.8,
    "binary_search": 16.9,
    "newton": 18,
    "formula": 15.3,
    "isqrt": 4.1,
    "bisect_all": 79
   },
   {
    "n": 100,
    "rows": 15.8,
    "binary_search": 35.9,
    "newton": 23.9,
    "formula": 15.3,
    "isqrt": 13.9,
    "bisect_all": 78.5
   },
   {
    "n": 1000,
    "rows": 40.5,
    "binary_search": 55.8,
    "newton": 32.5,
    "formula": 15.3,
    "isqrt": 13.9,
    "bisect_all": 78.5
   },
   {
    "n": 10000,
    "rows": 115.2,
    "binary_search": 77.6,
    "newton": 35.9,
    "formula": 15.3,
    "isqrt": 18.3,
    "bisect_all": 78.5
   },
   {
    "n": 100000,
    "rows": 357.1,
    "binary_search": 94.8,
    "newton": 31.4,
    "formula": 15.3,
    "isqrt": 22.6,
    "bisect_all": 78.5
   },
   {
    "n": 1000000,
    "rows": 1125.4,
    "binary_search": 104.7,
    "newton": 39.5,
    "formula": 15.3,
    "isqrt": 22.5,
    "bisect_all": 78.5
   },
   {
    "n": 10000000,
    "rows": 3591.3,
    "binary_search": 112.3,
    "newton": 36,
    "formula": 15.3,
    "isqrt": 22.6,
    "bisect_all": 78.5
   },
   {
    "n": 100000000,
    "rows": 11271.8,
    "binary_search": 120,
    "newton": 38.5,
    "formula": 15.3,
    "isqrt": 22.5,
    "bisect_all": 78.6
   },
   {
    "n": 2147483647,
    "rows": 53332.9,
    "binary_search": 126.3,
    "newton": 54.2,
    "formula": 15.3,
    "isqrt": 31.5,
    "bisect_all": 78.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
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
     "Arithmetic series",
     "gausov-zbir.html"
    ],
    [
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
    [
     "Newton's method",
     "njutnova-metoda.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "const",
     "const.html"
    ],
    [
     "f64",
     "f64.html"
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
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
