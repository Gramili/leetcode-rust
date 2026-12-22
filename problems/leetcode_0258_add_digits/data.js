// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "formula": "/// Pomeranje za jedan pre deljenja, pa nazad posle njega.\npub fn add_digits(num: i32) -> i32 {\n    // za nulu je -1 % 9 = -1, pa i ona izađe tačno: 0\n    1 + (num - 1) % 9\n}\n",
  "one_pass": "/// Posle svake cifre `root` je odgovor za do tada pročitane cifre.\npub fn add_digits(num: i32) -> i32 {\n    let (mut rest, mut root) = (num, 0);\n    while rest > 0 {\n        root += rest % 10;\n        if root > 9 {\n            // 10 do 18: zbir dve cifre tog broja je baš za 9 manji\n            root -= 9;\n        }\n        rest /= 10;\n    }\n    root\n}\n",
  "simulation": "/// Tačno ono što piše u zadatku.\npub fn add_digits(num: i32) -> i32 {\n    let mut num = num;\n    while num > 9 {\n        let mut sum = 0;\n        while num > 0 {\n            sum += num % 10; // poslednja cifra\n            num /= 10; // i broj bez nje\n        }\n        // zbir je mnogo manji od broja, pa krugova ima najviše tri\n        num = sum;\n    }\n    num\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "simulation": 2.4,
    "one_pass": 3.56,
    "formula": 2.24
   },
   {
    "n": 2,
    "simulation": 8.74,
    "one_pass": 6.81,
    "formula": 2.22
   },
   {
    "n": 3,
    "simulation": 11.22,
    "one_pass": 8.59,
    "formula": 2.22
   },
   {
    "n": 5,
    "simulation": 14.65,
    "one_pass": 11.39,
    "formula": 2.22
   },
   {
    "n": 7,
    "simulation": 17.65,
    "one_pass": 14.13,
    "formula": 2.29
   },
   {
    "n": 10,
    "simulation": 21.6,
    "one_pass": 17.91,
    "formula": 2.23
   }
  ],
  "digits": [
   {
    "n": 1,
    "simulation": 2.41,
    "one_pass": 3.58,
    "formula": 2.23
   },
   {
    "n": 2,
    "simulation": 10.24,
    "one_pass": 4.65,
    "formula": 2.31
   },
   {
    "n": 3,
    "simulation": 11.66,
    "one_pass": 6.67,
    "formula": 2.23
   },
   {
    "n": 5,
    "simulation": 15.42,
    "one_pass": 11.07,
    "formula": 2.28
   },
   {
    "n": 7,
    "simulation": 20.29,
    "one_pass": 15.28,
    "formula": 2.25
   },
   {
    "n": 10,
    "simulation": 28.18,
    "one_pass": 22.32,
    "formula": 2.22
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
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Digital root",
     "digitalni-koren.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "div_euclid",
     "div-euclid.html"
    ]
   ]
  ]
 ]
};
