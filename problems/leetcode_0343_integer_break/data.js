// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "equal_parts": "/// Proba 2, 3, ... n delova, svaki put što jednakijih.\npub fn integer_break(n: i32) -> i32 {\n    let product = |parts: i32| {\n        // delovi se razlikuju najviše za jedan: extra njih je veće\n        let (small, extra) = (n / parts, n % parts);\n        (small + 1).pow(extra as u32) * small.pow((parts - extra) as u32)\n    };\n    // jedan deo nije dozvoljen, zato se kreće od dva\n    (2..=n).map(product).max().unwrap_or(0)\n}\n",
  "table": "/// Za svaki broj proba svaki prvi deo; ostatak je već rešen.\npub fn integer_break(n: i32) -> i32 {\n    let n = n as usize;\n    // best[i] je najveći proizvod kad se i podeli na bar dva dela;\n    // jedinica ne može da se podeli, pa njeno polje ostaje 0\n    let mut best = vec![0; n + 1];\n    for i in 2..=n {\n        for first in 1..i {\n            let rest = i - first;\n            // ostatak sme da ostane ceo, ili da se deli dalje\n            let product = first as i32 * best[rest].max(rest as i32);\n            best[i] = best[i].max(product);\n        }\n    }\n    best[n]\n}\n",
  "threes": "/// Seče trojke dok ne ostane 2, 3 ili 4, i sve to izmnoži.\npub fn integer_break(n: i32) -> i32 {\n    // 2 i 3 bi bilo najbolje ostaviti cele, ali jedan rez je obavezan\n    if n <= 3 {\n        return n - 1;\n    }\n    // oduzete dve jedinice čuvaju ostatak od najmanje 2: bez njih bi\n    // za 4, 7, 10... na kraju ostala jedinica, a ona ne vredi ništa\n    let threes = (n - 2) / 3;\n    let last = n - 3 * threes;\n    3_i32.pow(threes as u32) * last\n}\n"
 },
 "bench": {
  "near": [
   {
    "n": 4,
    "table": 44.28,
    "equal_parts": 14.93,
    "threes": 4.63,
    "one_by_one": 4.29,
    "short_table": 20.79,
    "ready": 3.23
   },
   {
    "n": 10,
    "table": 105.32,
    "equal_parts": 53.14,
    "threes": 7.28,
    "one_by_one": 7.33,
    "short_table": 61.26,
    "ready": 3.23
   },
   {
    "n": 20,
    "table": 435.18,
    "equal_parts": 132.7,
    "threes": 9.48,
    "one_by_one": 10.01,
    "short_table": 149.89,
    "ready": 3.23
   },
   {
    "n": 30,
    "table": 1021.15,
    "equal_parts": 218.18,
    "threes": 10.14,
    "one_by_one": 10.23,
    "short_table": 216.91,
    "ready": 3.25
   },
   {
    "n": 40,
    "table": 1916.53,
    "equal_parts": 313.25,
    "threes": 9.41,
    "one_by_one": 12.09,
    "short_table": 282.56,
    "ready": 3.23
   },
   {
    "n": 58,
    "table": 4065.62,
    "equal_parts": 515.04,
    "threes": 10.15,
    "one_by_one": 11.4,
    "short_table": 354.87,
    "ready": 3.24
   }
  ],
  "mixed": [
   {
    "n": 4,
    "table": 44.33,
    "equal_parts": 15.01,
    "threes": 4.7,
    "one_by_one": 4.32,
    "short_table": 20.79,
    "ready": 3.24
   },
   {
    "n": 10,
    "table": 88.16,
    "equal_parts": 41.69,
    "threes": 7.77,
    "one_by_one": 8.43,
    "short_table": 49.63,
    "ready": 3.23
   },
   {
    "n": 20,
    "table": 233.26,
    "equal_parts": 88.62,
    "threes": 10.84,
    "one_by_one": 10.87,
    "short_table": 92.28,
    "ready": 3.23
   },
   {
    "n": 30,
    "table": 465.34,
    "equal_parts": 137.38,
    "threes": 12.85,
    "one_by_one": 12.76,
    "short_table": 126.95,
    "ready": 3.23
   },
   {
    "n": 40,
    "table": 785.08,
    "equal_parts": 192.51,
    "threes": 13.96,
    "one_by_one": 14.78,
    "short_table": 168.15,
    "ready": 3.23
   },
   {
    "n": 58,
    "table": 1581.62,
    "equal_parts": 649.3,
    "threes": 15.74,
    "one_by_one": 15.99,
    "short_table": 215.97,
    "ready": 3.24
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Fast exponentiation",
     "brzo-stepenovanje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "pow",
     "pow.html"
    ]
   ]
  ]
 ]
};
