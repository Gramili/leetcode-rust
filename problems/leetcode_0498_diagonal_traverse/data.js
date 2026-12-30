// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "diagonal_bounds": "/// Dijagonala je skup polja sa istim zbirom r + c.\npub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {\n    let (rows, cols) = (mat.len(), mat[0].len());\n    let mut order = Vec::with_capacity(rows * cols);\n    for sum in 0..rows + cols - 1 {\n        // kolona sum - r mora da bude od 0 do cols - 1\n        let top = sum.saturating_sub(cols - 1);\n        let bottom = sum.min(rows - 1);\n        let first = sum - top; // kolona u najvišem redu\n        let down = mat[top..=bottom]\n            .iter()\n            .enumerate()\n            // u svakom sledećem redu je kolona za jednu manja\n            .map(|(i, row)| row[first - i]);\n        if sum % 2 == 0 {\n            // ista polja, čitana od poslednjeg reda ka prvom\n            order.extend(down.rev());\n        } else {\n            order.extend(down);\n        }\n    }\n    order\n}\n",
  "group_by_sum": "/// Tabela se čita red po red, a svaka druga grupa se na kraju obrne.\npub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {\n    let (rows, cols) = (mat.len(), mat[0].len());\n    let mut groups = vec![Vec::new(); rows + cols - 1];\n    for (r, row) in mat.iter().enumerate() {\n        for (c, &value) in row.iter().enumerate() {\n            // u grupu stižu odozgo nadole, jer redovi idu redom\n            groups[r + c].push(value);\n        }\n    }\n    let mut order = Vec::with_capacity(rows * cols);\n    for (sum, mut group) in groups.into_iter().enumerate() {\n        if sum % 2 == 0 {\n            // parne dijagonale se čitaju naviše\n            group.reverse();\n        }\n        order.extend(group);\n    }\n    order\n}\n",
  "walk": "/// Smer se ne pamti: parnost zbira r + c ga već određuje.\npub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {\n    let (rows, cols) = (mat.len(), mat[0].len());\n    let mut order = Vec::with_capacity(rows * cols);\n    let (mut r, mut c) = (0, 0);\n    for _ in 0..rows * cols {\n        order.push(mat[r][c]);\n        if (r + c) % 2 == 0 {\n            // naviše; desna ivica se pita pre gornje, zbog ugla\n            if c + 1 == cols {\n                r += 1;\n            } else if r == 0 {\n                c += 1;\n            } else {\n                (r, c) = (r - 1, c + 1);\n            }\n        } else if r + 1 == rows {\n            // naniže; donja ivica se pita pre leve, opet zbog ugla\n            c += 1;\n        } else if c == 0 {\n            r += 1;\n        } else {\n            (r, c) = (r + 1, c - 1);\n        }\n    }\n    order\n}\n"
 },
 "bench": {
  "square": [
   {
    "n": 100,
    "group_by_sum": 1765.8,
    "walk": 447.3,
    "diagonal_bounds": 425.9,
    "row_order": 541
   },
   {
    "n": 1024,
    "group_by_sum": 14055.1,
    "walk": 3697.6,
    "diagonal_bounds": 2328.4,
    "row_order": 3402.5
   },
   {
    "n": 10000,
    "group_by_sum": 89331.9,
    "walk": 27898.7,
    "diagonal_bounds": 15102.2,
    "row_order": 26739.5
   },
   {
    "n": 102400,
    "group_by_sum": 685022,
    "walk": 295069.1,
    "diagonal_bounds": 156024,
    "row_order": 260812.9
   },
   {
    "n": 1000000,
    "group_by_sum": 11741350,
    "walk": 4153012,
    "diagonal_bounds": 3065497.5,
    "row_order": 2580997
   }
  ],
  "wide": [
   {
    "n": 100,
    "group_by_sum": 1333,
    "walk": 369.9,
    "diagonal_bounds": 406.4,
    "row_order": 466.1
   },
   {
    "n": 1024,
    "group_by_sum": 17961.2,
    "walk": 3074.3,
    "diagonal_bounds": 3239.1,
    "row_order": 3373.8
   },
   {
    "n": 10000,
    "group_by_sum": 167053.9,
    "walk": 27374,
    "diagonal_bounds": 28510.9,
    "row_order": 32106.2
   },
   {
    "n": 102400,
    "group_by_sum": 1823443,
    "walk": 288527.4,
    "diagonal_bounds": 289873.5,
    "row_order": 313964.8
   },
   {
    "n": 1000000,
    "group_by_sum": 27549705,
    "walk": 2846695.5,
    "diagonal_bounds": 2813558,
    "row_order": 3193824
   }
  ],
  "tall": [
   {
    "n": 100,
    "group_by_sum": 1734,
    "walk": 644.1,
    "diagonal_bounds": 689.8,
    "row_order": 781.2
   },
   {
    "n": 1024,
    "group_by_sum": 23677.7,
    "walk": 8086.9,
    "diagonal_bounds": 8206.3,
    "row_order": 8674.5
   },
   {
    "n": 10000,
    "group_by_sum": 217096.2,
    "walk": 77313.1,
    "diagonal_bounds": 78597.3,
    "row_order": 82398.2
   },
   {
    "n": 102400,
    "group_by_sum": 2233042,
    "walk": 796191.3,
    "diagonal_bounds": 808842.1,
    "row_order": 852766.7
   },
   {
    "n": 1000000,
    "group_by_sum": 29005615,
    "walk": 8522733,
    "diagonal_bounds": 8552693,
    "row_order": 9443893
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
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Diagonal traversal",
     "obilazak-po-dijagonalama.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "extend",
     "extend.html"
    ],
    [
     "into_iter",
     "into-iter.html"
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
