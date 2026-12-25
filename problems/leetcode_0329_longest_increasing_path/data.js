// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_value": "pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {\n    let cols = matrix[0].len();\n    // Broj polja i vrednost u jednom u64: poredi se prvo vrednost.\n    let mut order: Vec<u64> = matrix\n        .iter()\n        .flatten()\n        .enumerate()\n        .map(|(at, &value)| (value as u64) << 32 | at as u64)\n        .collect();\n    order.sort_unstable();\n\n    // Najduži put koji se završava u polju; nula znači „još nije na redu“.\n    let mut ending = vec![vec![0; cols]; matrix.len()];\n    let mut longest = 0;\n    for key in order {\n        let at = key as u32 as usize;\n        let (r, c) = (at / cols, at % cols);\n        let mut best = 0;\n        for (y, x) in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let next = matrix.get(y).and_then(|row| row.get(x));\n            // Jednak sused je možda već obrađen, a na put ne sme.\n            if next.is_some_and(|&value| value < matrix[r][c]) {\n                best = best.max(ending[y][x]);\n            }\n        }\n        ending[r][c] = best + 1;\n        longest = longest.max(best + 1);\n    }\n    longest\n}\n",
  "every_path": "pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {\n    /// Dužina najdužeg rastućeg puta koji kreće iz polja (r, c).\n    fn from(matrix: &[Vec<i32>], r: usize, c: usize) -> i32 {\n        let mut best = 0;\n        // Za r = 0 oduzimanje daje najveći usize, a tog reda nema.\n        for (y, x) in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let next = matrix.get(y).and_then(|row| row.get(x));\n            if next.is_some_and(|&value| value > matrix[r][c]) {\n                best = best.max(from(matrix, y, x));\n            }\n        }\n        // Najbolji nastavak, i ovo polje.\n        best + 1\n    }\n\n    let mut longest = 0;\n    for r in 0..matrix.len() {\n        for c in 0..matrix[r].len() {\n            longest = longest.max(from(&matrix, r, c));\n        }\n    }\n    longest\n}\n",
  "memo": "pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {\n    /// Dužina najdužeg rastućeg puta koji kreće iz polja (r, c).\n    fn from(matrix: &[Vec<i32>], known: &mut [Vec<i32>], r: usize, c: usize) -> i32 {\n        // Svaki put ima bar jedno polje, pa nula znači „nije računato“.\n        if known[r][c] != 0 {\n            return known[r][c];\n        }\n        let mut best = 0;\n        // Za r = 0 oduzimanje daje najveći usize, a tog reda nema.\n        for (y, x) in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            let next = matrix.get(y).and_then(|row| row.get(x));\n            if next.is_some_and(|&value| value > matrix[r][c]) {\n                best = best.max(from(matrix, known, y, x));\n            }\n        }\n        known[r][c] = best + 1;\n        best + 1\n    }\n\n    let mut known = vec![vec![0; matrix[0].len()]; matrix.len()];\n    let mut longest = 0;\n    for r in 0..matrix.len() {\n        for c in 0..matrix[r].len() {\n            longest = longest.max(from(&matrix, &mut known, r, c));\n        }\n    }\n    longest\n}\n",
  "peel_layers": "pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {\n    // Okvir od -1, manji od svakog broja, da provera ivice ne treba.\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    let width = cols + 2;\n    let mut value = vec![-1; (rows + 2) * width];\n    for (r, row) in matrix.iter().enumerate() {\n        let start = (r + 1) * width + 1;\n        value[start..start + cols].copy_from_slice(row);\n    }\n    let around = |at: usize| [at - width, at - 1, at + 1, at + width];\n\n    // Za svako polje: koliko manjih suseda još nije skinuto.\n    let mut waits = vec![0_u8; value.len()];\n    // Skinuta polja, sloj za slojem. Svako uđe jednom, pa mesta ima.\n    let mut order = Vec::with_capacity(rows * cols);\n    for r in 1..=rows {\n        for at in r * width + 1..=r * width + cols {\n            for to in around(at) {\n                // Okvir nije polje, pa se ne čeka.\n                let smaller = value[to] >= 0 && value[to] < value[at];\n                waits[at] += u8::from(smaller);\n            }\n            if waits[at] == 0 {\n                order.push(at);\n            }\n        }\n    }\n\n    let (mut layers, mut start) = (0, 0);\n    while start < order.len() {\n        // Sve što je dosad upisano, a nije obrađeno, čini jedan sloj.\n        let end = order.len();\n        layers += 1;\n        for i in start..end {\n            let at = order[i];\n            for to in around(at) {\n                if value[to] > value[at] {\n                    waits[to] -= 1;\n                    // Skinut je i poslednji manji: to je sledeći sloj.\n                    if waits[to] == 0 {\n                        order.push(to);\n                    }\n                }\n            }\n        }\n        start = end;\n    }\n    layers\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "every_path": 398.5,
    "memo": 311.5,
    "by_value": 597.6,
    "peel_layers": 318.4,
    "padded_memo": 302.3
   },
   {
    "n": 5,
    "every_path": 938.2,
    "memo": 809,
    "by_value": 1274.8,
    "peel_layers": 865.1,
    "padded_memo": 677.2
   },
   {
    "n": 10,
    "every_path": 6233,
    "memo": 3045.2,
    "by_value": 4498.1,
    "peel_layers": 3111.8,
    "padded_memo": 2536.7
   },
   {
    "n": 30,
    "every_path": 80619.9,
    "memo": 23743.3,
    "by_value": 34772.7,
    "peel_layers": 25945.8,
    "padded_memo": 20049.2
   },
   {
    "n": 100,
    "every_path": 940164,
    "memo": 255450.1,
    "by_value": 407731.9,
    "peel_layers": 258919.6,
    "padded_memo": 215303.1
   },
   {
    "n": 200,
    "every_path": 3827916.5,
    "memo": 1015279.3,
    "by_value": 1787674.2,
    "peel_layers": 1010902.7,
    "padded_memo": 854771.5
   }
  ],
  "digits": [
   {
    "n": 3,
    "every_path": 331.2,
    "memo": 315.2,
    "by_value": 615.3,
    "peel_layers": 345.8,
    "padded_memo": 283.2
   },
   {
    "n": 5,
    "every_path": 805.1,
    "memo": 815,
    "by_value": 1246.7,
    "peel_layers": 842.4,
    "padded_memo": 709.8
   },
   {
    "n": 10,
    "every_path": 3749.1,
    "memo": 3033.6,
    "by_value": 4262.9,
    "peel_layers": 3043.4,
    "padded_memo": 2461.2
   },
   {
    "n": 30,
    "every_path": 54935.6,
    "memo": 23706.8,
    "by_value": 33981.6,
    "peel_layers": 24061.2,
    "padded_memo": 20175.6
   },
   {
    "n": 100,
    "every_path": 624050,
    "memo": 254729.4,
    "by_value": 392516.5,
    "peel_layers": 255262.9,
    "padded_memo": 215296.1
   },
   {
    "n": 200,
    "every_path": 2503843.8,
    "memo": 1001602.7,
    "by_value": 1590365,
    "peel_layers": 1002825,
    "padded_memo": 862706.9
   }
  ],
  "slope": [
   {
    "n": 3,
    "every_path": 474.6,
    "memo": 294.8,
    "by_value": 447.4,
    "peel_layers": 262.3,
    "padded_memo": 256.3
   },
   {
    "n": 5,
    "every_path": 5189.4,
    "memo": 560.8,
    "by_value": 891.7,
    "peel_layers": 461.5,
    "padded_memo": 512.5
   },
   {
    "n": 10,
    "every_path": 3997326.1,
    "memo": 2023.9,
    "by_value": 2935.9,
    "peel_layers": 1472.8,
    "padded_memo": 1613
   },
   {
    "n": 30,
    "every_path": null,
    "memo": 15195.9,
    "by_value": 23924.1,
    "peel_layers": 11265.1,
    "padded_memo": 12730.8
   },
   {
    "n": 100,
    "every_path": null,
    "memo": 155556.9,
    "by_value": 296263.3,
    "peel_layers": 115328.9,
    "padded_memo": 133778.3
   },
   {
    "n": 200,
    "every_path": null,
    "memo": 600123.6,
    "by_value": 1267999.2,
    "peel_layers": 470737,
    "padded_memo": 563824.2
   }
  ],
  "snake": [
   {
    "n": 3,
    "every_path": 609.5,
    "memo": 281.2,
    "by_value": 451.3,
    "peel_layers": 270.4,
    "padded_memo": 259.6
   },
   {
    "n": 5,
    "every_path": 27556.6,
    "memo": 612,
    "by_value": 893.1,
    "peel_layers": 491.2,
    "padded_memo": 512.7
   },
   {
    "n": 10,
    "every_path": null,
    "memo": 2392.6,
    "by_value": 2963.8,
    "peel_layers": 1644.2,
    "padded_memo": 1636.7
   },
   {
    "n": 30,
    "every_path": null,
    "memo": 19339.1,
    "by_value": 24133.1,
    "peel_layers": 13233.1,
    "padded_memo": 12742.4
   },
   {
    "n": 100,
    "every_path": null,
    "memo": 224058.5,
    "by_value": 299864.1,
    "peel_layers": 126751.5,
    "padded_memo": 133984.7
   },
   {
    "n": 200,
    "every_path": null,
    "memo": 910004.6,
    "by_value": 1279068.5,
    "peel_layers": 490645.7,
    "padded_memo": 572175.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Graph",
     "graf.html"
    ],
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Topological sort",
     "topolosko-sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ],
    [
     "Kahn's algorithm",
     "kanov-algoritam.html"
    ],
    [
     "Level-order traversal",
     "obilazak-po-nivoima.html"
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Directed acyclic graph",
     "usmeren-graf-bez-krugova.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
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
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
