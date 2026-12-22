// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bottom_up": "pub fn minimum_total(mut triangle: Vec<Vec<i32>>) -> i32 {\n    // Sa dna se dalje ne ide, pa je tamo najmanji zbir sam broj. Zato\n    // poslednji red može odmah da posluži kao radni.\n    let Some(mut best) = triangle.pop() else {\n        return 0;\n    };\n\n    // Preostali redovi, od predposlednjeg do vrha.\n    for row in triangle.iter().rev() {\n        for (col, &cost) in row.iter().enumerate() {\n            // Oba polja ispod uvek postoje: to su mesta col i col + 1, i\n            // oba su još iz donjeg reda. Zbir ide na prvo od njih.\n            let pair = &mut best[col..col + 2];\n            pair[0] = cost + pair[0].min(pair[1]);\n        }\n    }\n\n    // Red se skratio na jedno polje, a to je vrh.\n    best[0]\n}\n",
  "brute_force": "pub fn minimum_total(triangle: Vec<Vec<i32>>) -> i32 {\n    /// Najmanji zbir od mesta `col` u prvom od preostalih redova do dna.\n    fn best(rows: &[Vec<i32>], col: usize) -> i32 {\n        // Ispod dna nema ničega, pa se ništa više ne plaća.\n        let Some((row, below)) = rows.split_first() else {\n            return 0;\n        };\n        // Sa mesta col se silazi na isto mesto ili na jedno desno.\n        let left = best(below, col);\n        let right = best(below, col + 1);\n        row[col] + left.min(right)\n    }\n\n    best(&triangle, 0)\n}\n",
  "memo": "pub fn minimum_total(triangle: Vec<Vec<i32>>) -> i32 {\n    /// `known` ima isti oblik kao trougao i pamti već nađene zbirove.\n    fn best(triangle: &[Vec<i32>], known: &mut [Vec<Option<i32>>], row: usize, col: usize) -> i32 {\n        if row == triangle.len() {\n            return 0;\n        }\n        // Na unutrašnje polje se stiže sa dva gornja, pa se drugi put\n        // samo pročita gotov broj.\n        if let Some(sum) = known[row][col] {\n            return sum;\n        }\n        let left = best(triangle, known, row + 1, col);\n        let right = best(triangle, known, row + 1, col + 1);\n        let sum = triangle[row][col] + left.min(right);\n        // Brojevi smeju da budu negativni, pa nijedan broj ne može da\n        // znači \"još nije računato\". Zato tabela drži Option.\n        known[row][col] = Some(sum);\n        sum\n    }\n\n    let mut known: Vec<Vec<Option<i32>>> =\n        triangle.iter().map(|row| vec![None; row.len()]).collect();\n    best(&triangle, &mut known, 0, 0)\n}\n",
  "top_down": "pub fn minimum_total(mut triangle: Vec<Vec<i32>>) -> i32 {\n    for row in 1..triangle.len() {\n        // Jedan red se čita, a sledeći menja, pa se trougao podeli na dva\n        // dela koji se ne preklapaju.\n        let (done, rest) = triangle.split_at_mut(row);\n        let above = &done[row - 1];\n        let line = &mut rest[0];\n\n        // Krajnja polja imaju samo jednog gornjeg suseda.\n        line[0] += above[0];\n        line[row] += above[row - 1];\n        // Sva ostala biraju manji od dva. Parovi suseda iz gornjeg reda\n        // idu redom, a poslednje polje za sebe para više nema.\n        for (cell, pair) in line[1..].iter_mut().zip(above.windows(2)) {\n            *cell += pair[0].min(pair[1]);\n        }\n    }\n\n    // Put sme da se završi bilo gde na dnu. Ulaz ima bar jedan red.\n    let bottom = &triangle[triangle.len() - 1];\n    bottom.iter().copied().min().unwrap_or(0)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 2,
    "brute_force": 65.9,
    "memo": 180.1,
    "top_down": 53,
    "bottom_up": 51.6
   },
   {
    "n": 5,
    "brute_force": 267.8,
    "memo": 431.7,
    "top_down": 113.5,
    "bottom_up": 108.6
   },
   {
    "n": 10,
    "brute_force": 6149,
    "memo": 1173.6,
    "top_down": 236.1,
    "bottom_up": 228.3
   },
   {
    "n": 20,
    "brute_force": 6157608,
    "memo": 3564.3,
    "top_down": 505.4,
    "bottom_up": 502.4
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 19555.7,
    "top_down": 1634.1,
    "bottom_up": 1752.8
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 78414.5,
    "top_down": 4498.2,
    "bottom_up": 4425.6
   },
   {
    "n": 200,
    "brute_force": null,
    "memo": 313517.2,
    "top_down": 13747.2,
    "bottom_up": 13096
   }
  ],
  "left": [
   {
    "n": 2,
    "brute_force": 68.3,
    "memo": 181.1,
    "top_down": 53,
    "bottom_up": 51.4
   },
   {
    "n": 5,
    "brute_force": 267.8,
    "memo": 438.1,
    "top_down": 115.9,
    "bottom_up": 115.6
   },
   {
    "n": 10,
    "brute_force": 6354.5,
    "memo": 1123.1,
    "top_down": 245.8,
    "bottom_up": 235.8
   },
   {
    "n": 20,
    "brute_force": 6293372.5,
    "memo": 3719.2,
    "top_down": 515.3,
    "bottom_up": 515.6
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 19469.3,
    "top_down": 1713.8,
    "bottom_up": 1635.4
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 67784.1,
    "top_down": 4416.2,
    "bottom_up": 4207.3
   },
   {
    "n": 200,
    "brute_force": null,
    "memo": 274790.2,
    "top_down": 13690.6,
    "bottom_up": 12643.3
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
     "Grid traversal",
     "kretanje-po-mrezi.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "let else",
     "let-else.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
