// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "use std::cmp::Ordering;\n\npub fn is_perfect_square(num: i32) -> bool {\n    // Najveći broj čiji kvadrat staje u i32. Sa njim kao gornjom\n    // granicom nijedno množenje ispod ne može da se prelije.\n    const LARGEST: i32 = 46_340;\n\n    // Koren, ako postoji, je u delu [low, high]; oba kraja se računaju.\n    let (mut low, mut high) = (1, LARGEST.min(num));\n\n    while low <= high {\n        let middle = low + (high - low) / 2;\n        match (middle * middle).cmp(&num) {\n            // Pogodak: koren je ceo broj.\n            Ordering::Equal => return true,\n            // Sredina je proverena, pa u oba slučaja i ona otpada.\n            Ordering::Less => low = middle + 1,\n            Ordering::Greater => high = middle - 1,\n        }\n    }\n\n    // Nijedan kandidat nije ostao: num je između dva kvadrata.\n    false\n}\n",
  "newton": "pub fn is_perfect_square(num: i32) -> bool {\n    // Svaki kvadrat pri deljenju sa 16 daje ostatak 0, 1, 4 ili 9. Bit na\n    // mestu r je jedinica kad je ostatak r dozvoljen.\n    const SQUARES: i32 = 0b10_0001_0011;\n    if (SQUARES >> (num & 15)) & 1 == 0 {\n        return false;\n    }\n\n    // Broj sa 2k ili 2k - 1 binarnih cifara je manji od 4^k, pa mu je\n    // koren manji od 2^k. Zadatak daje num >= 1, i ilog2 uvek postoji.\n    let k = (num.ilog2() + 1).div_ceil(2);\n\n    // Prvi korak, od pretpostavke 2^k: deljenje je ovde pomeranje.\n    let mut root = ((1 << k) + (num >> k)) / 2;\n\n    // Broj tačnih cifara se svaki put udvostruči. Za 31 bit su tri koraka\n    // uvek dovoljna, i potpun kvadrat tada stoji tačno na svom korenu.\n    for _ in 0..3 {\n        root = (root + num / root) / 2;\n    }\n\n    // Tek sada sme da se množi: posle tri koraka je root najviše 46340, a\n    // prve pretpostavke su veće, i njihov kvadrat ne bi stao u i32.\n    root * root == num\n}\n",
  "odd_numbers": "pub fn is_perfect_square(num: i32) -> bool {\n    // Koliko pločica još nije složeno u kvadrat.\n    let mut rest = num;\n    // Od kvadrata k x k do sledećeg fali tačno 2k + 1 pločica.\n    let mut layer = 1;\n\n    while rest > 0 {\n        rest -= layer;\n        layer += 2;\n    }\n\n    // Nula: poslednji sloj je popunjen do kraja. Manje od nule: nije.\n    rest == 0\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "odd_numbers": 2.8,
    "binary_search": 4.6,
    "newton": 18.3,
    "float_sqrt": 7,
    "newton_loop": 10.3,
    "plain_newton": 18.1
   },
   {
    "n": 10,
    "odd_numbers": 5.2,
    "binary_search": 19.8,
    "newton": 6.3,
    "float_sqrt": 10.3,
    "newton_loop": 14,
    "plain_newton": 18.8
   },
   {
    "n": 100,
    "odd_numbers": 11.7,
    "binary_search": 32.7,
    "newton": 7.8,
    "float_sqrt": 10.2,
    "newton_loop": 19.6,
    "plain_newton": 18.8
   },
   {
    "n": 1000,
    "odd_numbers": 24.6,
    "binary_search": 47.7,
    "newton": 7.6,
    "float_sqrt": 10.3,
    "newton_loop": 20.3,
    "plain_newton": 18.8
   },
   {
    "n": 10000,
    "odd_numbers": 58.2,
    "binary_search": 66.1,
    "newton": 7.8,
    "float_sqrt": 10.3,
    "newton_loop": 22.4,
    "plain_newton": 18.8
   },
   {
    "n": 100000,
    "odd_numbers": 154.3,
    "binary_search": 82.3,
    "newton": 7.6,
    "float_sqrt": 10.3,
    "newton_loop": 24.3,
    "plain_newton": 18.8
   },
   {
    "n": 1000000,
    "odd_numbers": 467.4,
    "binary_search": 86.7,
    "newton": 7.8,
    "float_sqrt": 10.3,
    "newton_loop": 21.9,
    "plain_newton": 18.8
   },
   {
    "n": 10000000,
    "odd_numbers": 1472.2,
    "binary_search": 94.8,
    "newton": 7.9,
    "float_sqrt": 10.3,
    "newton_loop": 20.9,
    "plain_newton": 18.8
   },
   {
    "n": 100000000,
    "odd_numbers": 4646.6,
    "binary_search": 102.4,
    "newton": 7.8,
    "float_sqrt": 10.3,
    "newton_loop": 32.4,
    "plain_newton": 18.8
   },
   {
    "n": 2147483647,
    "odd_numbers": 21724.4,
    "binary_search": 109.1,
    "newton": 8,
    "float_sqrt": 10.3,
    "newton_loop": 32.2,
    "plain_newton": 18.8
   }
  ],
  "square": [
   {
    "n": 1,
    "odd_numbers": 2.8,
    "binary_search": 4.6,
    "newton": 18.3,
    "float_sqrt": 7,
    "newton_loop": 10.3,
    "plain_newton": 18.2
   },
   {
    "n": 10,
    "odd_numbers": 6.1,
    "binary_search": 10.1,
    "newton": 18.9,
    "float_sqrt": 8.1,
    "newton_loop": 10.3,
    "plain_newton": 18.8
   },
   {
    "n": 100,
    "odd_numbers": 10.9,
    "binary_search": 25.1,
    "newton": 18.9,
    "float_sqrt": 9.2,
    "newton_loop": 18.7,
    "plain_newton": 18.8
   },
   {
    "n": 1000,
    "odd_numbers": 24.1,
    "binary_search": 42.8,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 16,
    "plain_newton": 18.8
   },
   {
    "n": 10000,
    "odd_numbers": 57.7,
    "binary_search": 61,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 14.8,
    "plain_newton": 18.8
   },
   {
    "n": 100000,
    "odd_numbers": 153.7,
    "binary_search": 76.1,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 23.1,
    "plain_newton": 18.8
   },
   {
    "n": 1000000,
    "odd_numbers": 467.7,
    "binary_search": 80.1,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 18.3,
    "plain_newton": 18.8
   },
   {
    "n": 10000000,
    "odd_numbers": 1471.1,
    "binary_search": 85.4,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 19.8,
    "plain_newton": 18.9
   },
   {
    "n": 100000000,
    "odd_numbers": 4646.9,
    "binary_search": 93.3,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 32.3,
    "plain_newton": 18.9
   },
   {
    "n": 2147483647,
    "odd_numbers": 21736.5,
    "binary_search": 99.3,
    "newton": 18.9,
    "float_sqrt": 10.3,
    "newton_loop": 33.2,
    "plain_newton": 18.8
   }
  ],
  "mixed": [
   {
    "n": 1,
    "odd_numbers": 2.8,
    "binary_search": 4.6,
    "newton": 18.3,
    "float_sqrt": 7,
    "newton_loop": 10.3,
    "plain_newton": 18.1
   },
   {
    "n": 10,
    "odd_numbers": 5.9,
    "binary_search": 15.3,
    "newton": 12.8,
    "float_sqrt": 9.2,
    "newton_loop": 14.3,
    "plain_newton": 18.6
   },
   {
    "n": 100,
    "odd_numbers": 10.9,
    "binary_search": 30.9,
    "newton": 16.7,
    "float_sqrt": 9.8,
    "newton_loop": 24.4,
    "plain_newton": 18.8
   },
   {
    "n": 1000,
    "odd_numbers": 24,
    "binary_search": 47.7,
    "newton": 14.9,
    "float_sqrt": 10.3,
    "newton_loop": 22.5,
    "plain_newton": 18.8
   },
   {
    "n": 10000,
    "odd_numbers": 57.6,
    "binary_search": 65.3,
    "newton": 14.9,
    "float_sqrt": 10.3,
    "newton_loop": 27.2,
    "plain_newton": 18.8
   },
   {
    "n": 100000,
    "odd_numbers": 154,
    "binary_search": 81.3,
    "newton": 14.6,
    "float_sqrt": 10.3,
    "newton_loop": 32.7,
    "plain_newton": 18.9
   },
   {
    "n": 1000000,
    "odd_numbers": 466.6,
    "binary_search": 84.2,
    "newton": 14.7,
    "float_sqrt": 10.3,
    "newton_loop": 28.3,
    "plain_newton": 18.8
   },
   {
    "n": 10000000,
    "odd_numbers": 1473.2,
    "binary_search": 91.9,
    "newton": 14.8,
    "float_sqrt": 10.3,
    "newton_loop": 33.2,
    "plain_newton": 18.8
   },
   {
    "n": 100000000,
    "odd_numbers": 4653.2,
    "binary_search": 99,
    "newton": 14.6,
    "float_sqrt": 10.3,
    "newton_loop": 36.9,
    "plain_newton": 18.8
   },
   {
    "n": 2147483647,
    "odd_numbers": 21655.8,
    "binary_search": 106.8,
    "newton": 14.7,
    "float_sqrt": 10.3,
    "newton_loop": 37.3,
    "plain_newton": 18.8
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
    ],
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
     "Arithmetic series",
     "gausov-zbir.html"
    ],
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Newton's method",
     "njutnova-metoda.html"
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
     "const",
     "const.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ]
   ]
  ]
 ]
};
