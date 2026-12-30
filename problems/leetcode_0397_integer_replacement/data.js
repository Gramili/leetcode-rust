// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "greedy": "pub fn integer_replacement(n: i32) -> i32 {\n    // Bez znaka staje i najveći i32 uvećan za jedan, a to je 2^31.\n    let mut n = n as u32;\n    let mut steps = 0;\n    while n != 1 {\n        if n & 1 == 0 {\n            // Koliko nula na kraju, toliko polovljenja zaredom.\n            let zeros = n.trailing_zeros();\n            n >>= zeros;\n            steps += zeros;\n        } else if n & 3 == 1 || n == 3 {\n            // Posle ovog koraka na kraju su bar dve nule, ili je n bilo 3.\n            n -= 1;\n            steps += 1;\n        } else {\n            // Kraj je 11: jedinica više pravi bar dve nule.\n            n += 1;\n            steps += 1;\n        }\n    }\n    steps as i32\n}\n",
  "memoized": "use std::collections::HashMap;\n\npub fn integer_replacement(n: i32) -> i32 {\n    fn steps(n: i32, known: &mut HashMap<i32, i32>) -> i32 {\n        if n == 1 {\n            return 0;\n        }\n        if let Some(&answer) = known.get(&n) {\n            // Isti broj je već rešen, drugim putem.\n            return answer;\n        }\n        let answer = if n % 2 == 0 {\n            1 + steps(n / 2, known)\n        } else {\n            // Korak ±1 i polovljenje zajedno; n + 1 se nigde ne računa.\n            let down = steps(n / 2, known);\n            let up = steps(n / 2 + 1, known);\n            2 + down.min(up)\n        };\n        known.insert(n, answer);\n        answer\n    }\n\n    steps(n, &mut HashMap::new())\n}\n",
  "signed_digits": "pub fn integer_replacement(n: i32) -> i32 {\n    // 3n ne staje u 32 bita.\n    let n = n as u64;\n    // Jedinica tamo gde put menja broj za ±1, i na mestu gde se završava.\n    let changes = (n ^ (3 * n)) >> 1;\n    // Najviša jedinica: toliko puta se polovi.\n    let halvings = changes.ilog2();\n    let ones = changes.count_ones() - 1;\n    // Put prolazi kroz 3, a odatle je naniže korak kraće nego preko 4.\n    let through_three = halvings >= 2 && changes >> (halvings - 2) == 0b101 && n.ilog2() < halvings;\n    (halvings + ones - u32::from(through_three)) as i32\n}\n",
  "try_both": "pub fn integer_replacement(n: i32) -> i32 {\n    fn steps(n: i32) -> i32 {\n        if n == 1 {\n            return 0;\n        }\n        if n % 2 == 0 {\n            // Paran nema izbora: jedan korak, i ostaje polovina.\n            return 1 + steps(n / 2);\n        }\n        // Neparan posle ±1 postane paran, pa sledi polovljenje: dva\n        // koraka. (n - 1) / 2 je n / 2, a (n + 1) / 2 je n / 2 + 1. Zato\n        // se n + 1 i ne računa, pa ni najveći i32 ne pravi teškoće.\n        let down = steps(n / 2);\n        let up = steps(n / 2 + 1);\n        2 + down.min(up)\n    }\n\n    steps(n)\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "try_both": 16.5,
    "memoized": 222.1,
    "greedy": 9.2,
    "signed_digits": 9.2,
    "one_by_one": 8.6,
    "two_values": 8.3
   },
   {
    "n": 100,
    "try_both": 59.5,
    "memoized": 510,
    "greedy": 18.2,
    "signed_digits": 5.8,
    "one_by_one": 17.3,
    "two_values": 17
   },
   {
    "n": 1000,
    "try_both": 215.2,
    "memoized": 946.9,
    "greedy": 23.7,
    "signed_digits": 5.3,
    "one_by_one": 30.6,
    "two_values": 27
   },
   {
    "n": 10000,
    "try_both": 1046.3,
    "memoized": 1236,
    "greedy": 33.7,
    "signed_digits": 9,
    "one_by_one": 46.3,
    "two_values": 39.6
   },
   {
    "n": 100000,
    "try_both": 3372.1,
    "memoized": 1875.2,
    "greedy": 40.1,
    "signed_digits": 5.8,
    "one_by_one": 59.8,
    "two_values": 52.1
   },
   {
    "n": 10000000,
    "try_both": 51121.8,
    "memoized": 2400.5,
    "greedy": 54.1,
    "signed_digits": 6.9,
    "one_by_one": 81.3,
    "two_values": 73.5
   },
   {
    "n": 2147483647,
    "try_both": 1075398,
    "memoized": 3798.5,
    "greedy": 65,
    "signed_digits": 5.3,
    "one_by_one": 103.7,
    "two_values": 97.4
   }
  ],
  "zeros": [
   {
    "n": 10,
    "try_both": 12.6,
    "memoized": 147.6,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 9.7,
    "two_values": 9.6
   },
   {
    "n": 100,
    "try_both": 15.3,
    "memoized": 252.4,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 11.3,
    "two_values": 12.5
   },
   {
    "n": 1000,
    "try_both": 17.7,
    "memoized": 409.2,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 13,
    "two_values": 15.6
   },
   {
    "n": 10000,
    "try_both": 20.8,
    "memoized": 523,
    "greedy": 9.7,
    "signed_digits": 8.8,
    "one_by_one": 15.1,
    "two_values": 19.6
   },
   {
    "n": 100000,
    "try_both": 23.1,
    "memoized": 814.5,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 16.6,
    "two_values": 22.6
   },
   {
    "n": 10000000,
    "try_both": 28.7,
    "memoized": 932.5,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 20.3,
    "two_values": 30.2
   },
   {
    "n": 2147483647,
    "try_both": 34.3,
    "memoized": 1634.4,
    "greedy": 9.7,
    "signed_digits": 8.9,
    "one_by_one": 24,
    "two_values": 39.2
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
