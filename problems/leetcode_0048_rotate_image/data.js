// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flip_and_transpose": "pub fn rotate(matrix: &mut Vec<Vec<i32>>) {\n    // Poslednji red postaje prvi. Zamenjuju se samo redovi kao celine,\n    // a brojevi u njima se ne pomeraju.\n    matrix.reverse();\n\n    // Transponovanje: polje (row, col) menja mesto sa poljem (col, row).\n    for row in 0..matrix.len() {\n        // Red iznad crte i redovi ispod nje mogu da se menjaju istovremeno.\n        let (above, below) = matrix.split_at_mut(row + 1);\n        let current = &mut above[row];\n\n        // Samo desno od dijagonale, inače bi se svaki par zamenio dvaput.\n        let values = &mut current[row + 1..];\n        for (other, value) in below.iter_mut().zip(values) {\n            std::mem::swap(value, &mut other[row]);\n        }\n    }\n}\n",
  "four_way": "pub fn rotate(matrix: &mut Vec<Vec<i32>>) {\n    let n = matrix.len();\n\n    // Prsten po prsten, od spoljnog. Kod neparnog n srednje polje miruje.\n    for ring in 0..n / 2 {\n        let last = n - 1 - ring;\n\n        // Poslednje polje stranice je prvo polje sledeće, pa se ne uzima.\n        for i in ring..last {\n            let across = n - 1 - i;\n\n            // Gornji broj se skloni, pa se ostala tri pomere redom.\n            let top = matrix[ring][i];\n            matrix[ring][i] = matrix[across][ring]; // levo ide gore\n            matrix[across][ring] = matrix[last][across]; // dole ide levo\n            matrix[last][across] = matrix[i][last]; // desno ide dole\n            matrix[i][last] = top; // sklonjeni ide desno\n        }\n    }\n}\n",
  "new_matrix": "pub fn rotate(matrix: &mut Vec<Vec<i32>>) {\n    let n = matrix.len();\n    let mut rotated = vec![vec![0; n]; n];\n\n    for (row, line) in matrix.iter().enumerate() {\n        for (col, &value) in line.iter().enumerate() {\n            // Prvi red postaje poslednja kolona, drugi pretposlednja.\n            rotated[col][n - 1 - row] = value;\n        }\n    }\n\n    // Nova matrica zauzima mesto stare, a stara se oslobađa.\n    *matrix = rotated;\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 2,
    "new_matrix": 101.1,
    "four_way": 30.2,
    "flip_and_transpose": 33.3
   },
   {
    "n": 5,
    "new_matrix": 195.4,
    "four_way": 53.8,
    "flip_and_transpose": 55.2
   },
   {
    "n": 10,
    "new_matrix": 416.5,
    "four_way": 146.6,
    "flip_and_transpose": 114.7
   },
   {
    "n": 20,
    "new_matrix": 1097,
    "four_way": 405.7,
    "flip_and_transpose": 271.8
   },
   {
    "n": 50,
    "new_matrix": 4744.9,
    "four_way": 2710.7,
    "flip_and_transpose": 1520.1
   },
   {
    "n": 100,
    "new_matrix": 15859.3,
    "four_way": 10904.1,
    "flip_and_transpose": 6404.5
   },
   {
    "n": 200,
    "new_matrix": 67647.3,
    "four_way": 43813.1,
    "flip_and_transpose": 23575.5
   },
   {
    "n": 500,
    "new_matrix": 820567.4,
    "four_way": 307196.9,
    "flip_and_transpose": 195203.1
   },
   {
    "n": 1000,
    "new_matrix": 7612050,
    "four_way": 1784358,
    "flip_and_transpose": 2747806.5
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Matrix transpose",
     "transponovanje.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
