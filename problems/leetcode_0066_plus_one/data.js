// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "carry_through": "pub fn plus_one(digits: Vec<i32>) -> Vec<i32> {\n    // Zbir može da ima jednu cifru više, pa se odmah traži i to mesto.\n    let mut result = Vec::with_capacity(digits.len() + 1);\n\n    // Jedinica koju dodajemo je isto što i prenos koji ulazi u poslednju\n    // kolonu. Tako početak nije poseban slučaj.\n    let mut carry = 1;\n\n    // Sabira se zdesna nalevo, kao na papiru.\n    for &digit in digits.iter().rev() {\n        let sum = digit + carry;\n        // Zbir je najviše 10: piše se poslednja cifra, a desetica prenosi.\n        result.push(sum % 10);\n        carry = sum / 10;\n    }\n\n    // Prenos je izašao iz najviše cifre: 99 + 1 = 100.\n    if carry > 0 {\n        result.push(carry);\n    }\n\n    // Cifre su upisane od jedinica naviše, a traže se obrnuto.\n    result.reverse();\n    result\n}\n",
  "early_stop": "pub fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {\n    // iter_mut daje promenljive reference, a rev ih daje od poslednje.\n    for digit in digits.iter_mut().rev() {\n        // Manja od devet: prenos ovde nestaje, i cifre levo od nje su\n        // već tačne. Nema potrebe ni da se pročitaju.\n        if *digit < 9 {\n            *digit += 1;\n            return digits;\n        }\n        // 9 + 1 = 10: piši nulu, a jedinicu prenesi sledećoj levo.\n        *digit = 0;\n    }\n\n    // Dovde se stiže samo ako su sve cifre bile devetke, i sve su sada\n    // nule. Fali jedinica napred i jedna nula više: 99 + 1 = 100.\n    digits[0] = 1;\n    digits.push(0);\n    digits\n}\n",
  "last_not_nine": "pub fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {\n    // Pretraga od kraja; rposition vraća mesto brojano od početka.\n    match digits.iter().rposition(|&digit| digit != 9) {\n        Some(i) => {\n            // Ova cifra upije prenos, pa levo od nje sve ostaje isto.\n            digits[i] += 1;\n            // Iza nje su same devetke, i svaka postaje nula.\n            digits[i + 1..].fill(0);\n        }\n        None => {\n            // Same devetke: 999 + 1 = 1000. Sve cifre su nule, a ispred\n            // njih je jedinica, pa je svejedno na kom kraju niz raste.\n            digits.fill(0);\n            digits[0] = 1;\n            digits.push(0);\n        }\n    }\n    digits\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "carry_through": 27.8,
    "last_not_nine": 13,
    "early_stop": 13.3
   },
   {
    "n": 3,
    "carry_through": 30.2,
    "last_not_nine": 10.2,
    "early_stop": 12.3
   },
   {
    "n": 10,
    "carry_through": 71.3,
    "last_not_nine": 12.5,
    "early_stop": 12.3
   },
   {
    "n": 30,
    "carry_through": 129.5,
    "last_not_nine": 11.8,
    "early_stop": 12.8
   },
   {
    "n": 100,
    "carry_through": 298.4,
    "last_not_nine": 17.8,
    "early_stop": 15.8
   },
   {
    "n": 1000,
    "carry_through": 2683,
    "last_not_nine": 18.6,
    "early_stop": 19
   },
   {
    "n": 10000,
    "carry_through": 26624.1,
    "last_not_nine": 40.7,
    "early_stop": 41.1
   }
  ],
  "nines": [
   {
    "n": 1,
    "carry_through": 27,
    "last_not_nine": 29.8,
    "early_stop": 28.9
   },
   {
    "n": 3,
    "carry_through": 31.9,
    "last_not_nine": 30.8,
    "early_stop": 29.4
   },
   {
    "n": 10,
    "carry_through": 73.9,
    "last_not_nine": 62.4,
    "early_stop": 58.8
   },
   {
    "n": 30,
    "carry_through": 132.1,
    "last_not_nine": 105,
    "early_stop": 98.7
   },
   {
    "n": 100,
    "carry_through": 303.4,
    "last_not_nine": 264.7,
    "early_stop": 238.8
   },
   {
    "n": 1000,
    "carry_through": 2698.3,
    "last_not_nine": 2167.6,
    "early_stop": 1908.5
   },
   {
    "n": 10000,
    "carry_through": 26687.7,
    "last_not_nine": 16089.3,
    "early_stop": 13131.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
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
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "fill",
     "fill.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
