// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {\n    /// Najmanji zbir od polja (row, col) do cilja, sa oba kraja.\n    fn best(grid: &[Vec<i32>], row: usize, col: usize) -> i32 {\n        let can_down = row + 1 < grid.len();\n        let can_right = col + 1 < grid[0].len();\n        let rest = match (can_down, can_right) {\n            // Cilj: dalje se ne ide.\n            (false, false) => 0,\n            // Donja ili desna ivica: samo jedan smer postoji.\n            (true, false) => best(grid, row + 1, col),\n            (false, true) => best(grid, row, col + 1),\n            // Oba smera se isprobaju do kraja, pa se uzme jeftiniji.\n            (true, true) => {\n                let down = best(grid, row + 1, col);\n                let right = best(grid, row, col + 1);\n                down.min(right)\n            }\n        };\n        grid[row][col] + rest\n    }\n\n    best(&grid, 0, 0)\n}\n",
  "dijkstra": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    // Najmanji do sada nađen zbir do svakog polja.\n    let mut best = vec![vec![i32::MAX; cols]; rows];\n    best[0][0] = grid[0][0];\n    // BinaryHeap daje najveći element, a Reverse okreće poređenje.\n    let mut heap = BinaryHeap::from([Reverse((grid[0][0], 0, 0))]);\n\n    while let Some(Reverse((sum, row, col))) = heap.pop() {\n        // Brojevi nisu negativni, pa jeftiniji put do ovog polja više ne\n        // može da se pojavi. Kad iz gomile izađe cilj, to je odgovor.\n        if (row, col) == (rows - 1, cols - 1) {\n            return sum;\n        }\n        // Zastareo zapis: u međuvremenu je nađen jeftiniji put dovde.\n        if sum > best[row][col] {\n            continue;\n        }\n        for (r, c) in [(row + 1, col), (row, col + 1)] {\n            if r == rows || c == cols {\n                continue;\n            }\n            let next = sum + grid[r][c];\n            // U gomilu ide samo ono što popravlja dosadašnji zbir.\n            if next < best[r][c] {\n                best[r][c] = next;\n                heap.push(Reverse((next, r, c)));\n            }\n        }\n    }\n    // Cilj je uvek dostižan, pa se dovde ne dolazi.\n    unreachable!()\n}\n",
  "in_place": "pub fn min_path_sum(mut grid: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n\n    // Do polja u prvom redu i prvoj koloni vodi samo jedan put, pa tu\n    // nema biranja, nego samo sabiranje.\n    for col in 1..cols {\n        grid[0][col] += grid[0][col - 1];\n    }\n    for row in 1..rows {\n        grid[row][0] += grid[row - 1][0];\n    }\n\n    for row in 1..rows {\n        for col in 1..cols {\n            // Oba suseda su već prepisana najmanjim zbirom do njih.\n            let before = grid[row - 1][col].min(grid[row][col - 1]);\n            grid[row][col] += before;\n        }\n    }\n\n    grid[rows - 1][cols - 1]\n}\n",
  "one_row": "pub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {\n    // \"Nemoguće\" za red iznad tabele. Samo iznad starta stoji 0, da bi\n    // put imao odakle da uđe u tabelu.\n    let mut best = vec![i32::MAX; grid[0].len()];\n    best[0] = 0;\n\n    for line in &grid {\n        // Levo od prve kolone nema polja, pa se odatle ne može doći.\n        let mut left = i32::MAX;\n        for (col, &cost) in line.iter().enumerate() {\n            // Manji od dva suseda, pa cena polja. U best[col] je još zbir\n            // iz gornjeg reda. Bar jedan sused uvek postoji, zato se cena\n            // nikad ne dodaje na i32::MAX.\n            left = left.min(best[col]) + cost;\n            // Broj iz gornjeg reda je iskorišćen i sme da se prepiše.\n            best[col] = left;\n        }\n    }\n\n    best[best.len() - 1]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 2,
    "brute_force": 57.7,
    "dijkstra": 213.6,
    "in_place": 47,
    "one_row": 60.8
   },
   {
    "n": 5,
    "brute_force": 976.9,
    "dijkstra": 1139.1,
    "in_place": 117.8,
    "one_row": 114.4
   },
   {
    "n": 10,
    "brute_force": 672536,
    "dijkstra": 4950.7,
    "in_place": 327.8,
    "one_row": 237.9
   },
   {
    "n": 30,
    "brute_force": null,
    "dijkstra": 48577,
    "in_place": 2505.8,
    "one_row": 1331.2
   },
   {
    "n": 100,
    "brute_force": null,
    "dijkstra": 620212.8,
    "in_place": 28236.8,
    "one_row": 12703
   },
   {
    "n": 200,
    "brute_force": null,
    "dijkstra": 2780141.2,
    "in_place": 110118.6,
    "one_row": 46623.1
   }
  ],
  "small": [
   {
    "n": 2,
    "brute_force": 56.9,
    "dijkstra": 217.1,
    "in_place": 47.2,
    "one_row": 60.1
   },
   {
    "n": 5,
    "brute_force": 976.6,
    "dijkstra": 1334.8,
    "in_place": 118,
    "one_row": 114.8
   },
   {
    "n": 10,
    "brute_force": 672951.6,
    "dijkstra": 6055.8,
    "in_place": 326.2,
    "one_row": 238.4
   },
   {
    "n": 30,
    "brute_force": null,
    "dijkstra": 63096.4,
    "in_place": 2516.5,
    "one_row": 1359
   },
   {
    "n": 100,
    "brute_force": null,
    "dijkstra": 803441.2,
    "in_place": 28205.8,
    "one_row": 12728.4
   },
   {
    "n": 200,
    "brute_force": null,
    "dijkstra": 3462719.5,
    "in_place": 110150,
    "one_row": 46622.3
   }
  ],
  "edge": [
   {
    "n": 2,
    "brute_force": 57.2,
    "dijkstra": 199.8,
    "in_place": 47.2,
    "one_row": 60.1
   },
   {
    "n": 5,
    "brute_force": 976.1,
    "dijkstra": 543.3,
    "in_place": 118,
    "one_row": 114.3
   },
   {
    "n": 10,
    "brute_force": 673350,
    "dijkstra": 1145.6,
    "in_place": 327.2,
    "one_row": 238.9
   },
   {
    "n": 30,
    "brute_force": null,
    "dijkstra": 3505.6,
    "in_place": 2497.2,
    "one_row": 1321.9
   },
   {
    "n": 100,
    "brute_force": null,
    "dijkstra": 16130,
    "in_place": 28280.5,
    "one_row": 12787
   },
   {
    "n": 200,
    "brute_force": null,
    "dijkstra": 51765.6,
    "in_place": 110026.1,
    "one_row": 46506.5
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
     "Dijkstra's algorithm",
     "dajkstrin-algoritam.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
