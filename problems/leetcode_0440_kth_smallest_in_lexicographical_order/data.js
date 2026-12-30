// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "digit_by_digit": "pub fn find_kth_number(n: i32, k: i32) -> i32 {\n    let (n, mut left) = (n as u32, k as u32 - 1);\n    // mesna vrednost prve cifre broja n\n    let mut power = 10_u32.pow(n.ilog10());\n    // puna grana sa toliko nivoa: 1 + 10 + 100 + ... = 11...1\n    // na primer 1000 + 1000 / 9 = 1111\n    let mut full = power + power / 9;\n    let mut x = 0;\n    // na prvom mestu nema nule\n    let mut lowest = 1;\n\n    // 1. dok put ide istim ciframa kao n\n    loop {\n        let same = n / power % 10;\n        // manje cifre imaju pune grane, a veće su kraće za jedan nivo\n        let before = (same - lowest) * full;\n        if left < before {\n            x = x * 10 + lowest + left / full;\n            left %= full;\n            break;\n        }\n        left -= before;\n        x = x * 10 + same;\n        // grana u kojoj je n: kraći nivoi su puni, a poslednji nije\n        let own = full / 10 + n % power + 1;\n        if left >= own {\n            full /= 10;\n            left -= own;\n            x += 1 + left / full;\n            left %= full;\n            break;\n        }\n        if left == 0 {\n            return x as i32;\n        }\n        // traženi nije sam x: jedan manje, i nivo niže\n        left -= 1;\n        full /= 10;\n        power /= 10;\n        lowest = 0;\n    }\n    // 2. put se odvojio od n, pa su sve grane u nastavku pune\n    while left > 0 {\n        left -= 1;\n        full /= 10;\n        x = x * 10 + left / full;\n        left %= full;\n    }\n    x as i32\n}\n",
  "skip_branches": "pub fn find_kth_number(n: i32, k: i32) -> i32 {\n    /// Koliko brojeva do n počinje ciframa broja x, računajući i x.\n    fn branch_size(x: i64, n: i64) -> i64 {\n        // na svakom nivou su to svi od `from` do pred `to`\n        let (mut from, mut to) = (x, x + 1);\n        let mut size = 0;\n        while from <= n {\n            size += to.min(n + 1) - from;\n            // i64: za n od milijardu ovde nastaje i deset milijardi\n            from *= 10;\n            to *= 10;\n        }\n        size\n    }\n\n    let n = i64::from(n);\n    let mut x = 1;\n    // koliko brojeva treba proći od x do traženog\n    let mut left = i64::from(k) - 1;\n    while left > 0 {\n        let size = branch_size(x, n);\n        if size <= left {\n            // traženi je iza cele grane: pravo na brata\n            left -= size;\n            x += 1;\n        } else {\n            // traženi je u ovoj grani, ali nije sam x\n            left -= 1;\n            x *= 10;\n        }\n    }\n    x as i32\n}\n",
  "walk": "pub fn find_kth_number(n: i32, k: i32) -> i32 {\n    // x · 10 ≤ n je isto što i x ≤ n / 10, a ne može da se prelije\n    let last_parent = n / 10;\n    let mut x = 1;\n    for _ in 1..k {\n        if x <= last_parent {\n            // ima nastavak: prvi je onaj sa dopisanom nulom\n            x *= 10;\n        } else {\n            // iza devetke i iza n nema brata: skida se poslednja cifra\n            while x % 10 == 9 || x == n {\n                x /= 10;\n            }\n            x += 1;\n        }\n    }\n    x\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "walk": 21.2,
    "skip_branches": 21.2,
    "digit_by_digit": 21.6
   },
   {
    "n": 100,
    "walk": 103.5,
    "skip_branches": 39.8,
    "digit_by_digit": 21.8
   },
   {
    "n": 1000,
    "walk": 1002.7,
    "skip_branches": 68.2,
    "digit_by_digit": 26.6
   },
   {
    "n": 10000,
    "walk": 10118.8,
    "skip_branches": 106.8,
    "digit_by_digit": 31.7
   },
   {
    "n": 1000000,
    "walk": 1105664,
    "skip_branches": 203.4,
    "digit_by_digit": 46.1
   },
   {
    "n": 100000000,
    "walk": null,
    "skip_branches": 330.4,
    "digit_by_digit": 61.4
   },
   {
    "n": 1000000000,
    "walk": null,
    "skip_branches": 405.1,
    "digit_by_digit": 69.3
   }
  ],
  "start": [
   {
    "n": 10,
    "walk": 21.3,
    "skip_branches": 21.5,
    "digit_by_digit": 21.8
   },
   {
    "n": 100,
    "walk": 17.4,
    "skip_branches": 20.9,
    "digit_by_digit": 20.8
   },
   {
    "n": 1000,
    "walk": 16.2,
    "skip_branches": 23,
    "digit_by_digit": 25
   },
   {
    "n": 10000,
    "walk": 15.3,
    "skip_branches": 26.7,
    "digit_by_digit": 30.8
   },
   {
    "n": 1000000,
    "walk": 14.2,
    "skip_branches": 34.8,
    "digit_by_digit": 41.9
   },
   {
    "n": 100000000,
    "walk": 13.5,
    "skip_branches": 44.7,
    "digit_by_digit": 50.9
   },
   {
    "n": 1000000000,
    "walk": 13.4,
    "skip_branches": 50.7,
    "digit_by_digit": 54.1
   }
  ],
  "end": [
   {
    "n": 10,
    "walk": 21.2,
    "skip_branches": 21.3,
    "digit_by_digit": 21.5
   },
   {
    "n": 100,
    "walk": 189.6,
    "skip_branches": 50.7,
    "digit_by_digit": 28.4
   },
   {
    "n": 1000,
    "walk": 1986.6,
    "skip_branches": 82.8,
    "digit_by_digit": 33.6
   },
   {
    "n": 10000,
    "walk": 20327.2,
    "skip_branches": 122.1,
    "digit_by_digit": 30.5
   },
   {
    "n": 1000000,
    "walk": 2047732.8,
    "skip_branches": 250.6,
    "digit_by_digit": 41.9
   },
   {
    "n": 100000000,
    "walk": null,
    "skip_branches": 436.7,
    "digit_by_digit": 57.3
   },
   {
    "n": 1000000000,
    "walk": null,
    "skip_branches": 548.2,
    "digit_by_digit": 64.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Tree traversal",
     "obilazak-stabla.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "pow",
     "pow.html"
    ]
   ]
  ]
 ]
};
