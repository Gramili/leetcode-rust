// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "/// Najviše ⌈log2 n⌉ poziva: 31 za najveće dozvoljeno n.\npub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {\n    // Prva neispravna je uvek između low i high, uključujući oba kraja.\n    let (mut low, mut high) = (1, n);\n    while low < high {\n        // Zbir low i high može da ne stane u i32, a razlika uvek staje.\n        let middle = low + (high - low) / 2;\n        if is_bad_version(middle) {\n            // Neispravna je, ali možda nije prva: ostaje u opsegu.\n            high = middle;\n        } else {\n            // Ispravna je, pa su takve i sve pre nje.\n            low = middle + 1;\n        }\n    }\n    low\n}\n",
  "exponential_search": "/// Oko 2 · log2(k) poziva, gde je k prva neispravna verzija.\npub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {\n    let (mut low, mut high) = (1, 1);\n    while high < n && !is_bad_version(high) {\n        // Ispravna je i ova i sve pre nje.\n        low = high + 1;\n        // Dvostruko više može da pređe i32; tada je granica ionako n.\n        high = high.saturating_mul(2).min(n);\n    }\n\n    // Greška je u poslednjem skoku, a on nije duži od svega pre njega.\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if is_bad_version(middle) {\n            high = middle;\n        } else {\n            low = middle + 1;\n        }\n    }\n    low\n}\n",
  "linear_scan": "/// Poziva je onoliko koliko ima ispravnih verzija, i još jedan: O(n).\npub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {\n    for version in 1..n {\n        if is_bad_version(version) {\n            return version;\n        }\n    }\n    // Bar jedna je neispravna, pa za poslednju ne treba ni pitati.\n    n\n}\n"
 },
 "bench": {
  "anywhere": [
   {
    "n": 10,
    "linear_scan": 21.8,
    "calls_linear_scan": 5.4,
    "binary_search": 23.3,
    "calls_binary_search": 3.4,
    "exponential_search": 19.9,
    "calls_exponential_search": 4.6
   },
   {
    "n": 100,
    "linear_scan": 115.7,
    "calls_linear_scan": 50,
    "binary_search": 42.9,
    "calls_binary_search": 6.7,
    "exponential_search": 49.4,
    "calls_exponential_search": 10.8
   },
   {
    "n": 1000,
    "linear_scan": 1068,
    "calls_linear_scan": 494.2,
    "binary_search": 63.8,
    "calls_binary_search": 10,
    "exponential_search": 82.4,
    "calls_exponential_search": 17.3
   },
   {
    "n": 10000,
    "linear_scan": 12207.4,
    "calls_linear_scan": 5769.8,
    "binary_search": 83.4,
    "calls_binary_search": 13.4,
    "exponential_search": 111.4,
    "calls_exponential_search": 24.3
   },
   {
    "n": 100000,
    "linear_scan": 96463.6,
    "calls_linear_scan": 45628.4,
    "binary_search": 103.2,
    "calls_binary_search": 16.7,
    "exponential_search": 139.2,
    "calls_exponential_search": 30.7
   },
   {
    "n": 1000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 121.6,
    "calls_binary_search": 19.9,
    "exponential_search": 166.1,
    "calls_exponential_search": 37.4
   },
   {
    "n": 1000000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 180.9,
    "calls_binary_search": 29.9,
    "exponential_search": 252.2,
    "calls_exponential_search": 57.4
   }
  ],
  "early": [
   {
    "n": 10,
    "linear_scan": 19.1,
    "calls_linear_scan": 4.5,
    "binary_search": 21.7,
    "calls_binary_search": 3.5,
    "exponential_search": 18.7,
    "calls_exponential_search": 4.3
   },
   {
    "n": 100,
    "linear_scan": 19.1,
    "calls_linear_scan": 4.4,
    "binary_search": 29.5,
    "calls_binary_search": 6.9,
    "exponential_search": 20.3,
    "calls_exponential_search": 4.3
   },
   {
    "n": 1000,
    "linear_scan": 25.2,
    "calls_linear_scan": 4.5,
    "binary_search": 40.3,
    "calls_binary_search": 10,
    "exponential_search": 18.8,
    "calls_exponential_search": 4.4
   },
   {
    "n": 10000,
    "linear_scan": 19.4,
    "calls_linear_scan": 4.5,
    "binary_search": 46.8,
    "calls_binary_search": 13.5,
    "exponential_search": 19,
    "calls_exponential_search": 4.3
   },
   {
    "n": 100000,
    "linear_scan": 19.3,
    "calls_linear_scan": 4.5,
    "binary_search": 55.8,
    "calls_binary_search": 16.9,
    "exponential_search": 18.8,
    "calls_exponential_search": 4.4
   },
   {
    "n": 1000000,
    "linear_scan": 19.4,
    "calls_linear_scan": 4.5,
    "binary_search": 65,
    "calls_binary_search": 20,
    "exponential_search": 19.1,
    "calls_exponential_search": 4.4
   },
   {
    "n": 1000000000,
    "linear_scan": 20.2,
    "calls_linear_scan": 4.5,
    "binary_search": 93.2,
    "calls_binary_search": 30,
    "exponential_search": 19.1,
    "calls_exponential_search": 4.4
   }
  ],
  "costly": [
   {
    "n": 10,
    "linear_scan": 1630.8,
    "calls_linear_scan": 5.4,
    "binary_search": 1038.7,
    "calls_binary_search": 3.4,
    "exponential_search": 1377.3,
    "calls_exponential_search": 4.6
   },
   {
    "n": 100,
    "linear_scan": 14967,
    "calls_linear_scan": 50,
    "binary_search": 2037.2,
    "calls_binary_search": 6.7,
    "exponential_search": 3254.6,
    "calls_exponential_search": 10.8
   },
   {
    "n": 1000,
    "linear_scan": 147758.4,
    "calls_linear_scan": 494.2,
    "binary_search": 3029.1,
    "calls_binary_search": 10,
    "exponential_search": 5255.4,
    "calls_exponential_search": 17.3
   },
   {
    "n": 10000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 4065.3,
    "calls_binary_search": 13.4,
    "exponential_search": 7327.2,
    "calls_exponential_search": 24.3
   },
   {
    "n": 100000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 5063.8,
    "calls_binary_search": 16.7,
    "exponential_search": 9288,
    "calls_exponential_search": 30.7
   },
   {
    "n": 1000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 6063.4,
    "calls_binary_search": 19.9,
    "exponential_search": 11311.1,
    "calls_exponential_search": 37.4
   },
   {
    "n": 1000000000,
    "linear_scan": null,
    "calls_linear_scan": null,
    "binary_search": 9130,
    "calls_binary_search": 29.9,
    "exponential_search": 17353.1,
    "calls_exponential_search": 57.4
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
     "Exponential search",
     "eksponencijalna-pretraga.html"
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
     "saturating_mul",
     "saturating-mul.html"
    ]
   ]
  ]
 ]
};
