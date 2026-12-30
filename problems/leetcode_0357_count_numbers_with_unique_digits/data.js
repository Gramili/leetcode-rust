// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn count_numbers_with_unique_digits(n: i32) -> i32 {\n    /// Broj čije su cifre u `used`, i svi koji se dobiju dopisivanjem\n    /// još najviše `left` cifara zdesna.\n    fn count(used: u32, left: i32) -> i32 {\n        let mut total = 1; // sam taj broj\n        if left > 0 {\n            for digit in 0..10 {\n                let bit = 1 << digit;\n                if used & bit == 0 {\n                    total += count(used | bit, left - 1);\n                }\n            }\n        }\n        total\n    }\n\n    let mut total = 1; // nula, jedini broj koji počinje nulom\n    if n > 0 {\n        for first in 1..10 {\n            total += count(1 << first, n - 1);\n        }\n    }\n    total\n}\n",
  "brute_force": "pub fn count_numbers_with_unique_digits(n: i32) -> i32 {\n    /// Jesu li sve cifre različite? Gleda ih zdesna nalevo.\n    fn all_different(mut x: u32) -> bool {\n        let mut seen = 0_u32; // bit d: cifra d je već viđena\n        loop {\n            let bit = 1 << (x % 10);\n            if seen & bit != 0 {\n                return false;\n            }\n            seen |= bit;\n            x /= 10;\n            // provera je na kraju, da bi i nula imala jednu cifru\n            if x == 0 {\n                return true;\n            }\n        }\n    }\n\n    let limit = 10_u32.pow(n as u32);\n    (0..limit).filter(|&x| all_different(x)).count() as i32\n}\n",
  "by_length": "pub fn count_numbers_with_unique_digits(n: i32) -> i32 {\n    let mut total = 1; // nula\n    let mut count = 9; // jednocifreni, od 1 do 9\n    // broj duži od 10 cifara mora neku da ponovi\n    for length in 1..=n.min(10) {\n        total += count;\n        // za sledeće mesto otpada `length` već upotrebljenih cifara\n        count *= 10 - length;\n    }\n    total\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "brute_force": 32.5,
    "backtracking": 21.4,
    "by_length": 2.9
   },
   {
    "n": 2,
    "brute_force": 537.7,
    "backtracking": 212.2,
    "by_length": 3.9
   },
   {
    "n": 3,
    "brute_force": 7274,
    "backtracking": 1908.2,
    "by_length": 5
   },
   {
    "n": 4,
    "brute_force": 105664.7,
    "backtracking": 13906.7,
    "by_length": 6.5
   },
   {
    "n": 5,
    "brute_force": 1300118.8,
    "backtracking": 121218.6,
    "by_length": 8.1
   },
   {
    "n": 6,
    "brute_force": 14524177,
    "backtracking": 770371.1,
    "by_length": 9.6
   },
   {
    "n": 7,
    "brute_force": 147735195,
    "backtracking": 3594309.5,
    "by_length": 11.4
   },
   {
    "n": 8,
    "brute_force": 1495773220,
    "backtracking": 12263876,
    "by_length": 13.1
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
     "Permutations",
     "permutacije.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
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
     "pow",
     "pow.html"
    ]
   ]
  ]
 ]
};
