// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flood": "pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    // Prvo kopno na koje se naiđe čitanjem red po red.\n    let first = grid.iter().enumerate().find_map(|(r, row)| {\n        let c = row.iter().position(|&cell| cell == 1)?;\n        Some((r, c))\n    });\n    let Some((r, c)) = first else { return 0 };\n    let mut seen = vec![vec![false; cols]; rows];\n    let mut stack = vec![(r, c)];\n    seen[r][c] = true;\n    let mut fence = 0;\n    while let Some((r, c)) = stack.pop() {\n        for (y, x) in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            // wrapping_sub ispod nule da ogroman broj, pa polje iznad\n            // prvog reda padne na istoj proveri kao ono ispod poslednjeg.\n            if y >= rows || x >= cols || grid[y][x] == 0 {\n                // Pogled preko ove stranice ne vidi kopno: tu je ograda.\n                fence += 1;\n            } else if !seen[y][x] {\n                // Oznaka ide pre steka, da polje ne uđe dvaput.\n                seen[y][x] = true;\n                stack.push((y, x));\n            }\n        }\n    }\n    fence\n}\n",
  "four_neighbors": "pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {\n    // Van mreže `get` vraća None, a to nije kopno. Ivica zato nema\n    // posebnu granu.\n    let land = |r: usize, c: usize| {\n        let cell = grid.get(r).and_then(|row| row.get(c));\n        cell == Some(&1)\n    };\n    let mut fence = 0;\n    for (r, row) in grid.iter().enumerate() {\n        for (c, &cell) in row.iter().enumerate() {\n            if cell == 1 {\n                // Svaki od četiri suseda koji nije kopno doda jedan.\n                fence += i32::from(!land(r.wrapping_sub(1), c));\n                fence += i32::from(!land(r + 1, c));\n                fence += i32::from(!land(r, c.wrapping_sub(1)));\n                fence += i32::from(!land(r, c + 1));\n            }\n        }\n    }\n    fence\n}\n",
  "shared_edges": "pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {\n    let (mut cells, mut pairs) = (0, 0);\n    for (r, row) in grid.iter().enumerate() {\n        // Polje je 0 ili 1, pa je zbir reda broj polja kopna u njemu.\n        let here = row.iter().sum::<i32>();\n        // Red bez kopna nema ni parova.\n        if here == 0 {\n            continue;\n        }\n        cells += here;\n        // Parovi levo-desno: `a & b` je 1 samo kad su oba kopno.\n        pairs += row.windows(2).map(|w| w[0] & w[1]).sum::<i32>();\n        // Parovi gore-dole: isto, sa redom ispod. Poslednji ga nema.\n        if let Some(below) = grid.get(r + 1) {\n            let both = row.iter().zip(below).map(|(a, b)| a & b);\n            pairs += both.sum::<i32>();\n        }\n    }\n    4 * cells - 2 * pairs\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "flood": 98.2,
    "four_neighbors": 34.5,
    "shared_edges": 32.4
   },
   {
    "n": 3,
    "flood": 258.2,
    "four_neighbors": 87.4,
    "shared_edges": 78.2
   },
   {
    "n": 10,
    "flood": 1588.7,
    "four_neighbors": 546,
    "shared_edges": 294.9
   },
   {
    "n": 30,
    "flood": 9740.8,
    "four_neighbors": 3323.6,
    "shared_edges": 1189.7
   },
   {
    "n": 100,
    "flood": 88634,
    "four_neighbors": 32235,
    "shared_edges": 8200.1
   }
  ],
  "full": [
   {
    "n": 1,
    "flood": 98.5,
    "four_neighbors": 34.4,
    "shared_edges": 32.6
   },
   {
    "n": 3,
    "flood": 286.9,
    "four_neighbors": 87,
    "shared_edges": 73.7
   },
   {
    "n": 10,
    "flood": 1740.4,
    "four_neighbors": 510.8,
    "shared_edges": 251.5
   },
   {
    "n": 30,
    "flood": 12336.6,
    "four_neighbors": 3741.8,
    "shared_edges": 1076.4
   },
   {
    "n": 100,
    "flood": 130863.9,
    "four_neighbors": 41193.4,
    "shared_edges": 8454.6
   }
  ],
  "comb": [
   {
    "n": 1,
    "flood": 98.4,
    "four_neighbors": 34.4,
    "shared_edges": 32.6
   },
   {
    "n": 3,
    "flood": 205.4,
    "four_neighbors": 81.3,
    "shared_edges": 73.1
   },
   {
    "n": 10,
    "flood": 1027.1,
    "four_neighbors": 377.9,
    "shared_edges": 259.9
   },
   {
    "n": 30,
    "flood": 6188.4,
    "four_neighbors": 2388.2,
    "shared_edges": 1077.9
   },
   {
    "n": 100,
    "flood": 61044.6,
    "four_neighbors": 25498.2,
    "shared_edges": 8537.7
   }
  ],
  "speck": [
   {
    "n": 1,
    "flood": 98.5,
    "four_neighbors": 34.5,
    "shared_edges": 32.5
   },
   {
    "n": 3,
    "flood": 164.8,
    "four_neighbors": 67.2,
    "shared_edges": 63.9
   },
   {
    "n": 10,
    "flood": 435.8,
    "four_neighbors": 228.4,
    "shared_edges": 172.7
   },
   {
    "n": 30,
    "flood": 1357.7,
    "four_neighbors": 1145.7,
    "shared_edges": 603.5
   },
   {
    "n": 100,
    "flood": 12022.3,
    "four_neighbors": 10884.2,
    "shared_edges": 5016.6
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
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Flood fill",
     "popunjavanje-oblasti.html"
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
     "Stack",
     "stek.html"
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
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
