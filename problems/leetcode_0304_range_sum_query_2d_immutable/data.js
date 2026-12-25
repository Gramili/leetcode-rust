// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "corner_sums": "pub struct NumMatrix {\n    // Tabela (m + 1) × (n + 1), red za redom u jednom nizu. Na mestu\n    // (r, c) je zbir prvih r redova i prvih c kolona.\n    sums: Vec<i32>,\n    width: usize,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        let width = matrix.first().map_or(0, Vec::len) + 1;\n        // Prvi red i prva kolona ostaju nule: nula redova, nula kolona.\n        let mut sums = vec![0; (matrix.len() + 1) * width];\n        for (r, row) in matrix.iter().enumerate() {\n            // Gotovi redovi se čitaju, a ispod njih se piše sledeći.\n            let (done, rest) = sums.split_at_mut((r + 1) * width);\n            let above = &done[r * width + 1..];\n            let mut line = 0;\n            for ((slot, x), up) in rest[1..].iter_mut().zip(row).zip(above) {\n                // Ovaj red dovde, i sve iznad njega do iste kolone.\n                line += x;\n                *slot = up + line;\n            }\n        }\n        NumMatrix { sums, width }\n    }\n\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let at = |r: usize, c: usize| self.sums[r * self.width + c];\n        let (top, left) = (row1 as usize, col1 as usize);\n        // Granica je iza poslednjeg reda i iza poslednje kolone.\n        let (bottom, right) = (row2 as usize + 1, col2 as usize + 1);\n        // Višak iznad i višak levo; ugao je oduzet dvaput, pa se vraća.\n        at(bottom, right) - at(top, right) - at(bottom, left) + at(top, left)\n    }\n}\n",
  "per_query": "pub struct NumMatrix {\n    matrix: Vec<Vec<i32>>,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        // Tabela se samo preuzme.\n        NumMatrix { matrix }\n    }\n\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let mut sum = 0;\n        for row in &self.matrix[row1 as usize..=row2 as usize] {\n            // Iz svakog reda samo kolone pravougaonika, sa oba kraja.\n            sum += row[col1 as usize..=col2 as usize].iter().sum::<i32>();\n        }\n        sum\n    }\n}\n",
  "row_prefix": "pub struct NumMatrix {\n    // rows[r][c] je zbir prvih c brojeva u redu r.\n    rows: Vec<Vec<i32>>,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        let mut rows = Vec::with_capacity(matrix.len());\n        for row in matrix {\n            let mut sums = Vec::with_capacity(row.len() + 1);\n            let mut sum = 0;\n            // Ispred prve kolone nema ničega.\n            sums.push(0);\n            for x in row {\n                sum += x;\n                sums.push(sum);\n            }\n            rows.push(sums);\n        }\n        NumMatrix { rows }\n    }\n\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let (from, to) = (col1 as usize, col2 as usize + 1);\n        let rows = &self.rows[row1 as usize..=row2 as usize];\n        // Deo jednog reda je jedno oduzimanje, ali redova može biti m.\n        rows.iter().map(|sums| sums[to] - sums[from]).sum()\n    }\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 10,
    "per_query": 291468.4,
    "row_prefix": 125877.5,
    "corner_sums": 44608
   },
   {
    "n": 30,
    "per_query": 598370.9,
    "row_prefix": 192626.3,
    "corner_sums": 45881.6
   },
   {
    "n": 100,
    "per_query": 2279350.5,
    "row_prefix": 415934.3,
    "corner_sums": 56076.7
   },
   {
    "n": 200,
    "per_query": 6997544,
    "row_prefix": 1020354.3,
    "corner_sums": 119899.9
   }
  ],
  "flat": [
   {
    "n": 10,
    "per_query": 135309,
    "row_prefix": 41913.2,
    "corner_sums": 45292.9
   },
   {
    "n": 30,
    "per_query": 177453.4,
    "row_prefix": 44159.6,
    "corner_sums": 45377.1
   },
   {
    "n": 100,
    "per_query": 202140.3,
    "row_prefix": 56806.9,
    "corner_sums": 56692.1
   },
   {
    "n": 200,
    "per_query": 237093.2,
    "row_prefix": 98146.3,
    "corner_sums": 122212.9
   }
  ],
  "one": [
   {
    "n": 10,
    "per_query": 169.8,
    "row_prefix": 498.3,
    "corner_sums": 317.5
   },
   {
    "n": 30,
    "per_query": 455.3,
    "row_prefix": 2504.1,
    "corner_sums": 1461
   },
   {
    "n": 100,
    "per_query": 2242.5,
    "row_prefix": 13509.6,
    "corner_sums": 9910.3
   },
   {
    "n": 200,
    "per_query": 5011.7,
    "row_prefix": 47028,
    "corner_sums": 36089.7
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
     "2D prefix sums",
     "prefiksni-zbirovi-u-tabeli.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Inclusion-exclusion",
     "ukljucivanje-i-iskljucivanje.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
