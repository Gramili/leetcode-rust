// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "full_scan": "pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    // contains ide redom i staje čim nađe broj, a any staje na prvom\n    // redu koji ga ima. Uređenost tabele se ovde ne koristi.\n    matrix.iter().any(|row| row.contains(&target))\n}\n",
  "one_array": "pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    let cols = matrix[0].len();\n\n    // Redovi se nastavljaju jedan na drugi. Traži se u low..high,\n    // gde su to mesta u tom zamišljenom nizu, a ne u tabeli.\n    let (mut low, mut high) = (0, matrix.len() * cols);\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        // Koliko je celih redova pre mesta, i koliko polja u svom redu.\n        let value = matrix[middle / cols][middle % cols];\n\n        if value == target {\n            return true;\n        }\n        if value < target {\n            low = middle + 1; // sve do sredine je premalo\n        } else {\n            high = middle; // od sredine nadalje je preveliko\n        }\n    }\n\n    false\n}\n",
  "row_then_column": "pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    // Početni brojevi redova rastu, pa se granica između onih koji su\n    // najviše target i onih koji su veći nalazi polovljenjem.\n    let after = matrix.partition_point(|row| row[0] <= target);\n\n    // Broj može da bude samo u poslednjem redu pre te granice. Ako\n    // takvog nema, target je manji od svega u tabeli, i odgovor je ne.\n    after\n        .checked_sub(1)\n        .is_some_and(|r| matrix[r].binary_search(&target).is_ok())\n}\n",
  "staircase": "pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    // Kolone desno od ovog broja su već odbačene. Kreće se od svih.\n    let mut width = matrix[0].len();\n\n    for row in &matrix {\n        // Polje row[width - 1] je najveće u preostalom delu reda i\n        // najmanje u preostalom delu svoje kolone.\n        while width > 0 && row[width - 1] > target {\n            // I sve ispod njega je veće, pa kolona otpada cela.\n            width -= 1;\n        }\n        if width > 0 && row[width - 1] == target {\n            return true;\n        }\n        // Najveći preostali u redu je manji od traženog, pa otpada\n        // ceo red. Sledeći krug petlje silazi za jedan.\n    }\n\n    false\n}\n"
 },
 "bench": {
  "hit": [
   {
    "n": 2,
    "full_scan": 17.2,
    "staircase": 15.2,
    "one_array": 27.1,
    "row_then_column": 9
   },
   {
    "n": 5,
    "full_scan": 30.4,
    "staircase": 27,
    "one_array": 54.9,
    "row_then_column": 26
   },
   {
    "n": 10,
    "full_scan": 63.1,
    "staircase": 47.2,
    "one_array": 89.5,
    "row_then_column": 50.8
   },
   {
    "n": 20,
    "full_scan": 99.4,
    "staircase": 78.6,
    "one_array": 133.9,
    "row_then_column": 81.6
   },
   {
    "n": 50,
    "full_scan": 285.7,
    "staircase": 170.6,
    "one_array": 219.9,
    "row_then_column": 147
   },
   {
    "n": 100,
    "full_scan": 832.9,
    "staircase": 343,
    "one_array": 332.7,
    "row_then_column": 251.3
   },
   {
    "n": 300,
    "full_scan": 7781.1,
    "staircase": 1018.5,
    "one_array": 692.5,
    "row_then_column": 643.1
   }
  ],
  "miss": [
   {
    "n": 2,
    "full_scan": 11.1,
    "staircase": 16.5,
    "one_array": 29.6,
    "row_then_column": 9.1
   },
   {
    "n": 5,
    "full_scan": 31.4,
    "staircase": 31.9,
    "one_array": 61.6,
    "row_then_column": 26
   },
   {
    "n": 10,
    "full_scan": 92,
    "staircase": 56.6,
    "one_array": 98.2,
    "row_then_column": 51
   },
   {
    "n": 20,
    "full_scan": 145.1,
    "staircase": 99.3,
    "one_array": 143.3,
    "row_then_column": 81.7
   },
   {
    "n": 50,
    "full_scan": 464.2,
    "staircase": 220,
    "one_array": 229.6,
    "row_then_column": 147
   },
   {
    "n": 100,
    "full_scan": 1471.1,
    "staircase": 431.7,
    "one_array": 340.6,
    "row_then_column": 250.2
   },
   {
    "n": 300,
    "full_scan": 15064.6,
    "staircase": 1265.8,
    "one_array": 695.4,
    "row_then_column": 643.1
   }
  ],
  "corner": [
   {
    "n": 2,
    "full_scan": 9.6,
    "staircase": 8.3,
    "one_array": 9.9,
    "row_then_column": 9
   },
   {
    "n": 5,
    "full_scan": 31.8,
    "staircase": 25.5,
    "one_array": 41.9,
    "row_then_column": 25.2
   },
   {
    "n": 10,
    "full_scan": 81.9,
    "staircase": 48.8,
    "one_array": 65.7,
    "row_then_column": 49.6
   },
   {
    "n": 20,
    "full_scan": 136.4,
    "staircase": 92.4,
    "one_array": 98.6,
    "row_then_column": 81
   },
   {
    "n": 50,
    "full_scan": 428.4,
    "staircase": 218.4,
    "one_array": 178.7,
    "row_then_column": 145.8
   },
   {
    "n": 100,
    "full_scan": 1337.5,
    "staircase": 454.9,
    "one_array": 303.7,
    "row_then_column": 247.5
   },
   {
    "n": 300,
    "full_scan": 13746.4,
    "staircase": 1507.4,
    "one_array": 643.2,
    "row_then_column": 631.5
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
     "Staircase search",
     "stepenicasta-pretraga.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
    ],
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "binary_search",
     "binary-search.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ]
   ]
  ]
 ]
};
