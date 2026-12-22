// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Vreme O(m · n), dodatna memorija O(1).\npub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    matrix.iter().any(|row| row.contains(&target))\n}\n",
  "shorter_side": "/// Vreme O(min(m, n) · log max(m, n)), dodatna memorija O(1).\npub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    let (rows, columns) = (matrix.len(), matrix[0].len());\n    if rows <= columns {\n        // Redovi su duži: polovi svaki red.\n        return matrix.iter().any(|row| row.binary_search(&target).is_ok());\n    }\n    // Kolone su duže: polovi svaku kolonu.\n    (0..columns).any(|c| {\n        // Prvi red u kom broj iz ove kolone nije manji od traženog.\n        let at = matrix.partition_point(|row| row[c] < target);\n        matrix.get(at).is_some_and(|row| row[c] == target)\n    })\n}\n",
  "staircase": "/// Vreme O(m + n), dodatna memorija O(1).\npub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {\n    // Koliko je kolona sleva još u igri.\n    let mut width = matrix[0].len();\n    for row in &matrix {\n        // Veći od traženog: i sve ispod njega je veće, otpada kolona.\n        while width > 0 && row[width - 1] > target {\n            width -= 1;\n        }\n        // Kolona više nema, pa nema ni gde da se traži.\n        if width == 0 {\n            return false;\n        }\n        if row[width - 1] == target {\n            return true;\n        }\n        // Manji od traženog: i sve levo je manje, otpada red.\n    }\n    false\n}\n"
 },
 "bench": {
  "miss": [
   {
    "n": 5,
    "brute_force": 34.4,
    "shorter_side": 38.5,
    "staircase": 59.6
   },
   {
    "n": 10,
    "brute_force": 105.9,
    "shorter_side": 93,
    "staircase": 133
   },
   {
    "n": 30,
    "brute_force": 432.6,
    "shorter_side": 398.4,
    "staircase": 393.9
   },
   {
    "n": 100,
    "brute_force": 1748.4,
    "shorter_side": 1916.1,
    "staircase": 1323.1
   },
   {
    "n": 200,
    "brute_force": 8282.5,
    "shorter_side": 6621.2,
    "staircase": 2866
   },
   {
    "n": 300,
    "brute_force": 17404.2,
    "shorter_side": 11628,
    "staircase": 4257.2
   }
  ],
  "hit": [
   {
    "n": 5,
    "brute_force": 36.8,
    "shorter_side": 42.7,
    "staircase": 47.2
   },
   {
    "n": 10,
    "brute_force": 72.3,
    "shorter_side": 80.4,
    "staircase": 84.4
   },
   {
    "n": 30,
    "brute_force": 258.7,
    "shorter_side": 261.2,
    "staircase": 210.5
   },
   {
    "n": 100,
    "brute_force": 989,
    "shorter_side": 1096.9,
    "staircase": 648.4
   },
   {
    "n": 200,
    "brute_force": 4347.4,
    "shorter_side": 3546.9,
    "staircase": 1302.7
   },
   {
    "n": 300,
    "brute_force": 9381.6,
    "shorter_side": 6419.4,
    "staircase": 1958.2
   }
  ],
  "wide": [
   {
    "n": 5,
    "brute_force": 34.4,
    "shorter_side": 38.6,
    "staircase": 59.4
   },
   {
    "n": 10,
    "brute_force": 50.3,
    "shorter_side": 47.7,
    "staircase": 82.2
   },
   {
    "n": 30,
    "brute_force": 74,
    "shorter_side": 68.3,
    "staircase": 103.9
   },
   {
    "n": 100,
    "brute_force": 98.2,
    "shorter_side": 107.4,
    "staircase": 164.5
   },
   {
    "n": 200,
    "brute_force": 185.7,
    "shorter_side": 138.1,
    "staircase": 250.7
   },
   {
    "n": 300,
    "brute_force": 281.1,
    "shorter_side": 161.7,
    "staircase": 337.6
   }
  ],
  "tall": [
   {
    "n": 5,
    "brute_force": 34.4,
    "shorter_side": 38.6,
    "staircase": 59.5
   },
   {
    "n": 10,
    "brute_force": 67,
    "shorter_side": 114.6,
    "staircase": 94.9
   },
   {
    "n": 30,
    "brute_force": 207.1,
    "shorter_side": 216.7,
    "staircase": 162.8
   },
   {
    "n": 100,
    "brute_force": 699.6,
    "shorter_side": 507.5,
    "staircase": 415.1
   },
   {
    "n": 200,
    "brute_force": 1406.3,
    "shorter_side": 783.8,
    "staircase": 780.5
   },
   {
    "n": 300,
    "brute_force": 2072.6,
    "shorter_side": 1031.4,
    "staircase": 1137.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Matrix",
     "matrica.html"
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
     "get",
     "get.html"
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
