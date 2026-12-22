// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "floyd": "/// Brzi pravi dva koraka dok spori pravi jedan; u krugu se sretnu.\npub fn is_happy(n: i32) -> bool {\n    /// Zbir kvadrata cifara.\n    fn step(mut n: i32) -> i32 {\n        let mut sum = 0;\n        while n > 0 {\n            let digit = n % 10;\n            sum += digit * digit;\n            n /= 10;\n        }\n        sum\n    }\n\n    // brzi kreće korak ispred, jer bi inače bili jednaki već na početku\n    let (mut slow, mut fast) = (n, step(n));\n    while slow != fast {\n        slow = step(slow);\n        fast = step(step(fast));\n    }\n    // i jedinica je krug, dužine jedan: 1 vodi u 1. Susret se uvek\n    // desi, i pitanje je samo u kom krugu\n    slow == 1\n}\n",
  "known_cycle": "/// Svaki broj stigne do 1 ili do 4, pa su to jedina dva kraja.\npub fn is_happy(n: i32) -> bool {\n    let mut at = n;\n    while at != 1 && at != 4 {\n        // zbir kvadrata cifara broja at\n        let mut rest = at;\n        at = 0;\n        while rest > 0 {\n            let digit = rest % 10;\n            at += digit * digit;\n            rest /= 10;\n        }\n    }\n    at == 1\n}\n",
  "seen_set": "use std::collections::HashSet;\n\n/// Ide dok ne stigne do 1 ili do broja koji je već bio.\npub fn is_happy(n: i32) -> bool {\n    /// Zbir kvadrata cifara.\n    fn step(mut n: i32) -> i32 {\n        let mut sum = 0;\n        while n > 0 {\n            let digit = n % 10;\n            sum += digit * digit;\n            n /= 10;\n        }\n        sum\n    }\n\n    let mut seen = HashSet::new();\n    let mut at = n;\n    // `insert` vraća false kad je broj već u skupu. Porediti samo sa\n    // početnim brojem nije dovoljno: krug ne mora da prođe kroz njega\n    while at != 1 && seen.insert(at) {\n        at = step(at);\n    }\n    at == 1\n}\n",
  "small_table": "/// Jedan zbir kvadrata i jedno čitanje, za svaki ulaz.\npub fn is_happy(n: i32) -> bool {\n    /// Zbir kvadrata cifara; `const`, da bi radio i pri prevođenju.\n    const fn step(mut n: usize) -> usize {\n        let mut sum = 0;\n        while n > 0 {\n            let digit = n % 10;\n            sum += digit * digit;\n            n /= 10;\n        }\n        sum\n    }\n\n    // deset cifara po najviše 9 · 9 daje 810; mesto 0 se ne koristi\n    const HAPPY: [bool; 811] = {\n        let mut happy = [false; 811];\n        let mut start = 1;\n        while start < happy.len() {\n            // svaki lanac se prati do kraja: do 1 ili do 4\n            let mut at = start;\n            while at != 1 && at != 4 {\n                at = step(at);\n            }\n            happy[start] = at == 1;\n            start += 1;\n        }\n        happy\n    };\n\n    // broj je srećan tačno kad je srećan njegov sledbenik\n    HAPPY[step(n as usize)]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "seen_set": 494.36,
    "floyd": 96.92,
    "known_cycle": 43.52,
    "small_table": 3.21
   },
   {
    "n": 2,
    "seen_set": 531.85,
    "floyd": 99.14,
    "known_cycle": 53.33,
    "small_table": 5.13
   },
   {
    "n": 3,
    "seen_set": 650.72,
    "floyd": 118.43,
    "known_cycle": 66.68,
    "small_table": 7.47
   },
   {
    "n": 5,
    "seen_set": 692.58,
    "floyd": 133.85,
    "known_cycle": 77.3,
    "small_table": 12.33
   },
   {
    "n": 7,
    "seen_set": 705.08,
    "floyd": 144.19,
    "known_cycle": 82.01,
    "small_table": 17.62
   },
   {
    "n": 10,
    "seen_set": 744.25,
    "floyd": 159.46,
    "known_cycle": 89.52,
    "small_table": 25.83
   }
  ],
  "happy": [
   {
    "n": 1,
    "seen_set": 119.06,
    "floyd": 33.89,
    "known_cycle": 17.65,
    "small_table": 3.24
   },
   {
    "n": 2,
    "seen_set": 143.38,
    "floyd": 44.05,
    "known_cycle": 26.75,
    "small_table": 5.14
   },
   {
    "n": 3,
    "seen_set": 199.71,
    "floyd": 62.94,
    "known_cycle": 37.64,
    "small_table": 7.48
   },
   {
    "n": 5,
    "seen_set": 218.73,
    "floyd": 73.24,
    "known_cycle": 44.94,
    "small_table": 12.3
   },
   {
    "n": 7,
    "seen_set": 236.16,
    "floyd": 87.63,
    "known_cycle": 51.44,
    "small_table": 17.81
   },
   {
    "n": 10,
    "seen_set": 251.96,
    "floyd": 103.64,
    "known_cycle": 60.78,
    "small_table": 25.77
   }
  ],
  "unhappy": [
   {
    "n": 1,
    "seen_set": 622.1,
    "floyd": 114.04,
    "known_cycle": 50.46,
    "small_table": 3.23
   },
   {
    "n": 2,
    "seen_set": 661.88,
    "floyd": 110.88,
    "known_cycle": 58.86,
    "small_table": 5.16
   },
   {
    "n": 3,
    "seen_set": 720.3,
    "floyd": 126.48,
    "known_cycle": 70,
    "small_table": 7.47
   },
   {
    "n": 5,
    "seen_set": 760.76,
    "floyd": 142.23,
    "known_cycle": 81.9,
    "small_table": 12.29
   },
   {
    "n": 7,
    "seen_set": 774.54,
    "floyd": 152.56,
    "known_cycle": 86.23,
    "small_table": 17.63
   },
   {
    "n": 10,
    "seen_set": 767.49,
    "floyd": 167.81,
    "known_cycle": 93.49,
    "small_table": 25.75
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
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
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "const",
     "const.html"
    ]
   ]
  ]
 ]
};
