// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "/// Najviše ⌊log2 n⌋ poziva: 30 za najveće dozvoljeno n.\npub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {\n    // Zamišljeni broj je uvek između low i high, uključujući oba kraja.\n    let (mut low, mut high) = (1, n);\n    while low < high {\n        // Zbir low i high može da ne stane u i32, a razlika uvek staje.\n        let middle = low + (high - low) / 2;\n        match guess(middle) {\n            0 => return middle,\n            // Minus znači da je zamišljeni broj MANJI od pitanog.\n            -1 => high = middle - 1,\n            // Jedinica: zamišljeni broj je veći, i traži se desno.\n            _ => low = middle + 1,\n        }\n    }\n    // Ostao je jedan broj, i on je odgovor i bez pitanja.\n    low\n}\n",
  "linear_scan": "/// Pita 1, 2, 3...; smer odgovora ne koristi, gleda samo da li je nula.\npub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {\n    for number in 1..n {\n        if guess(number) == 0 {\n            return number;\n        }\n    }\n    // Broj sigurno postoji, pa za poslednji ne treba ni pitati.\n    n\n}\n",
  "three_parts": "/// Krugova je manje nego kod polovljenja, ali svaki ume da košta dva poziva.\npub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {\n    // Zamišljeni broj je uvek između low i high, uključujući oba kraja.\n    let (mut low, mut high) = (1, n);\n    while low < high {\n        // Dve tačke dele opseg na tri približno jednaka dela.\n        let third = (high - low) / 3;\n        let (first, second) = (low + third, high - third);\n        match guess(first) {\n            0 => return first,\n            // Broj je u levoj trećini: drugo pitanje nije potrebno.\n            -1 => {\n                high = first - 1;\n                continue;\n            }\n            _ => low = first + 1,\n        }\n        // Levo je isključeno; ostaje da se razdvoje sredina i desno.\n        match guess(second) {\n            0 => return second,\n            -1 => high = second - 1,\n            _ => low = second + 1,\n        }\n    }\n    low\n}\n"
 },
 "bench": {
  "anywhere": [
   {
    "n": 10,
    "linear_scan": 28.3,
    "calls_linear_scan": 5.4,
    "binary_search": 19.6,
    "calls_binary_search": 2.5,
    "three_parts": 22,
    "calls_three_parts": 2.9
   },
   {
    "n": 100,
    "linear_scan": 168,
    "calls_linear_scan": 50,
    "binary_search": 45.4,
    "calls_binary_search": 5.4,
    "three_parts": 47.4,
    "calls_three_parts": 6.1
   },
   {
    "n": 1000,
    "linear_scan": 1576.3,
    "calls_linear_scan": 494.2,
    "binary_search": 71.8,
    "calls_binary_search": 8.5,
    "three_parts": 75.2,
    "calls_three_parts": 9.3
   },
   {
    "n": 10000,
    "linear_scan": 18113.5,
    "calls_linear_scan": 5769.8,
    "binary_search": 98.6,
    "calls_binary_search": 11.9,
    "three_parts": 101.9,
    "calls_three_parts": 12.6
   },
   {
    "n": 100000,
    "linear_scan": 143096.6,
    "calls_linear_scan": 45628.4,
    "binary_search": 126.5,
    "calls_binary_search": 15.3,
    "three_parts": 128.6,
    "calls_three_parts": 16
   },
   {
    "n": 1000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 152.8,
    "calls_binary_search": 18.5,
    "three_parts": 152.9,
    "calls_three_parts": 19.4
   },
   {
    "n": 1000000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 230,
    "calls_binary_search": 28.5,
    "three_parts": 234.9,
    "calls_three_parts": 30.2
   }
  ],
  "early": [
   {
    "n": 10,
    "linear_scan": 25.2,
    "calls_linear_scan": 4.5,
    "binary_search": 18.6,
    "calls_binary_search": 2.3,
    "three_parts": 20.8,
    "calls_three_parts": 2.6
   },
   {
    "n": 100,
    "linear_scan": 25,
    "calls_linear_scan": 4.4,
    "binary_search": 35.1,
    "calls_binary_search": 5.6,
    "three_parts": 30.9,
    "calls_three_parts": 4.6
   },
   {
    "n": 1000,
    "linear_scan": 25.1,
    "calls_linear_scan": 4.5,
    "binary_search": 47.1,
    "calls_binary_search": 8.7,
    "three_parts": 41.8,
    "calls_three_parts": 6.8
   },
   {
    "n": 10000,
    "linear_scan": 25.2,
    "calls_linear_scan": 4.5,
    "binary_search": 56.6,
    "calls_binary_search": 12.1,
    "three_parts": 53.7,
    "calls_three_parts": 8.8
   },
   {
    "n": 100000,
    "linear_scan": 25.3,
    "calls_linear_scan": 4.5,
    "binary_search": 69.6,
    "calls_binary_search": 15.6,
    "three_parts": 62.9,
    "calls_three_parts": 10.6
   },
   {
    "n": 1000000,
    "linear_scan": 25.2,
    "calls_linear_scan": 4.5,
    "binary_search": 81.8,
    "calls_binary_search": 18.6,
    "three_parts": 70.7,
    "calls_three_parts": 12.5
   },
   {
    "n": 1000000000,
    "linear_scan": 25.6,
    "calls_linear_scan": 4.5,
    "binary_search": 119.8,
    "calls_binary_search": 28.6,
    "three_parts": 103.1,
    "calls_three_parts": 19.1
   }
  ],
  "costly": [
   {
    "n": 10,
    "linear_scan": 1937.6,
    "calls_linear_scan": 5.4,
    "binary_search": 908.7,
    "calls_binary_search": 2.5,
    "three_parts": 1065.9,
    "calls_three_parts": 2.9
   },
   {
    "n": 100,
    "linear_scan": 17766.5,
    "calls_linear_scan": 50,
    "binary_search": 1960.3,
    "calls_binary_search": 5.4,
    "three_parts": 2192.8,
    "calls_three_parts": 6.1
   },
   {
    "n": 1000,
    "linear_scan": 175596.3,
    "calls_linear_scan": 494.2,
    "binary_search": 3058.9,
    "calls_binary_search": 8.5,
    "three_parts": 3374.7,
    "calls_three_parts": 9.3
   },
   {
    "n": 10000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 4314.1,
    "calls_binary_search": 11.9,
    "three_parts": 4544.8,
    "calls_three_parts": 12.6
   },
   {
    "n": 100000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 5530.7,
    "calls_binary_search": 15.3,
    "three_parts": 5790.7,
    "calls_three_parts": 16
   },
   {
    "n": 1000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 6693.4,
    "calls_binary_search": 18.5,
    "three_parts": 6995.9,
    "calls_three_parts": 19.4
   },
   {
    "n": 1000000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 10272.2,
    "calls_binary_search": 28.5,
    "three_parts": 10893.1,
    "calls_three_parts": 30.2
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "match",
     "match.html"
    ]
   ]
  ]
 ]
};
