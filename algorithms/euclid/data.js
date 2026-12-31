// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary": "pub fn gcd(mut a: u64, mut b: u64) -> u64 {\n    if a < b {\n        (a, b) = (b, a);\n    }\n    // Nula nema poslednju jedinicu, pa u petlju ne sme da uđe.\n    if b == 0 {\n        return a;\n    }\n    // Kad je jedan mnogo duži, jedno deljenje menja mnogo krugova.\n    if a >> 4 > b {\n        a %= b;\n        if a == 0 {\n            return b;\n        }\n    }\n    // Dvojke koje dele oba broja pripadaju odgovoru; vraćaju se na kraju.\n    let shared = (a | b).trailing_zeros();\n    // Dvojke koje ima samo jedan broj nisu zajedničke i smeju da odu.\n    a >>= a.trailing_zeros();\n    b >>= b.trailing_zeros();\n    while a != b {\n        // Oba su neparna, pa je razlika parna i sigurno se skraćuje.\n        let diff = a.abs_diff(b);\n        a = a.min(b);\n        b = diff >> diff.trailing_zeros();\n    }\n    a << shared\n}\n",
  "remainder": "pub fn gcd(mut a: u64, mut b: u64) -> u64 {\n    // Kad ostatka više nema, manja stranica je tačno popločala veću.\n    while b != 0 {\n        // Kvadrat stranice b staje a / b puta, a ostaje traka a % b.\n        (a, b) = (b, a % b);\n    }\n    a\n}\n",
  "subtract": "pub fn gcd(mut a: u64, mut b: u64) -> u64 {\n    // Nula se od broja može oduzimati zauvek, pa se rešava unapred.\n    if a == 0 || b == 0 {\n        return a.max(b);\n    }\n    // Dok stranice nisu jednake, od duže se odseca jedan kvadrat.\n    while a != b {\n        if a > b {\n            a -= b;\n        } else {\n            b -= a;\n        }\n    }\n    // Ostao je kvadrat: to je najveća pločica.\n    a\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 8,
    "subtract": 51.8,
    "remainder": 32.4,
    "binary": 18.1
   },
   {
    "n": 16,
    "subtract": 140.5,
    "remainder": 66.9,
    "binary": 34.4
   },
   {
    "n": 24,
    "subtract": 330,
    "remainder": 98.3,
    "binary": 50.5
   },
   {
    "n": 32,
    "subtract": 448,
    "remainder": 125.9,
    "binary": 72.5
   },
   {
    "n": 40,
    "subtract": 677.2,
    "remainder": 213.1,
    "binary": 92.5
   },
   {
    "n": 48,
    "subtract": 771.7,
    "remainder": 270,
    "binary": 108.5
   },
   {
    "n": 56,
    "subtract": 858.1,
    "remainder": 321.8,
    "binary": 124
   },
   {
    "n": 63,
    "subtract": 1343.6,
    "remainder": 368.2,
    "binary": 138.5
   }
  ],
  "fibonaci": [
   {
    "n": 8,
    "subtract": 12.4,
    "remainder": 32,
    "binary": 12.6
   },
   {
    "n": 16,
    "subtract": 49.3,
    "remainder": 141.1,
    "binary": 32.1
   },
   {
    "n": 24,
    "subtract": 61.4,
    "remainder": 200.3,
    "binary": 43.5
   },
   {
    "n": 32,
    "subtract": 97.7,
    "remainder": 297,
    "binary": 63.3
   },
   {
    "n": 40,
    "subtract": 121.5,
    "remainder": 410.7,
    "binary": 77.8
   },
   {
    "n": 48,
    "subtract": 147.9,
    "remainder": 546.9,
    "binary": 83.4
   },
   {
    "n": 56,
    "subtract": 173.3,
    "remainder": 683.7,
    "binary": 105.9
   },
   {
    "n": 63,
    "subtract": 195.1,
    "remainder": 800.1,
    "binary": 137.1
   }
  ],
  "daleki": [
   {
    "n": 8,
    "subtract": 43.3,
    "remainder": 27.8,
    "binary": 18.6
   },
   {
    "n": 16,
    "subtract": 2342.9,
    "remainder": 27.1,
    "binary": 21.4
   },
   {
    "n": 24,
    "subtract": 582086.6,
    "remainder": 27.4,
    "binary": 21.7
   },
   {
    "n": 32,
    "subtract": null,
    "remainder": 26.7,
    "binary": 21.9
   },
   {
    "n": 40,
    "subtract": null,
    "remainder": 33.2,
    "binary": 26
   },
   {
    "n": 48,
    "subtract": null,
    "remainder": 32.7,
    "binary": 26.2
   },
   {
    "n": 56,
    "subtract": null,
    "remainder": 34.4,
    "binary": 26.8
   },
   {
    "n": 63,
    "subtract": null,
    "remainder": 34.8,
    "binary": 27.5
   }
  ],
  "siroki": [
   {
    "n": 64,
    "remainder": 462.3,
    "binary": 344.4
   },
   {
    "n": 96,
    "remainder": 1200,
    "binary": 509.7
   },
   {
    "n": 127,
    "remainder": 1916.1,
    "binary": 608.5
   }
  ]
 },
 "concepts": []
};
