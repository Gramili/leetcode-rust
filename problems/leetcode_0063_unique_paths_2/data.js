// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "around_obstacles": "pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    if grid[0][0] == 1 || grid[rows - 1][cols - 1] == 1 {\n        return 0;\n    }\n\n    // Paskalov trougao: choose[a][b] puteva ima a koraka, od kojih je b\n    // nadole. Brojevi su ogromni, pa se čuvaju samo poslednja 32 bita.\n    let mut choose = vec![vec![1_u32; rows]; rows + cols - 1];\n    for steps in 1..choose.len() {\n        for down in 1..rows.min(steps) {\n            let last_down = choose[steps - 1][down - 1];\n            let last_right = choose[steps - 1][down];\n            choose[steps][down] = last_down.wrapping_add(last_right);\n        }\n    }\n    let free = |down: usize, right: usize| choose[down + right][down];\n\n    // Prepreke red po red, sleva nadesno, a na kraju cilj. Svaka prepreka\n    // kroz koju se može stići do neke druge stoji na spisku pre nje.\n    let mut points: Vec<(usize, usize, u32)> = Vec::new();\n    for (r, line) in grid.iter().enumerate() {\n        for (c, &cell) in line.iter().enumerate() {\n            if cell == 0 && (r, c) != (rows - 1, cols - 1) {\n                continue;\n            }\n            // Svi putevi dovde, kao da drugih prepreka nema...\n            let mut clean = free(r, c);\n            for &(pr, pc, before) in &points {\n                if pc <= c {\n                    // ...manje oni kojima je (pr, pc) prva prepreka.\n                    let through = before.wrapping_mul(free(r - pr, c - pc));\n                    clean = clean.wrapping_sub(through);\n                }\n            }\n            points.push((r, c, clean));\n        }\n    }\n\n    // Poslednji je cilj. Pravi odgovor staje u 32 bita, pa je tačan.\n    points[points.len() - 1].2 as i32\n}\n",
  "brute_force": "pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {\n    /// Broj puteva od polja (row, col) do donjeg desnog ugla.\n    fn paths(grid: &[Vec<i32>], row: usize, col: usize) -> i32 {\n        // Van tabele ili na prepreci: ovuda se do cilja ne stiže.\n        // get za nepostojeće mesto vraća None, pa je jedna provera dovoljna\n        // za obe ivice.\n        if grid.get(row).and_then(|line| line.get(col)) != Some(&0) {\n            return 0;\n        }\n        // Cilj je slobodan, što je provereno red iznad: jedan put je gotov.\n        if row == grid.len() - 1 && col == grid[0].len() - 1 {\n            return 1;\n        }\n        paths(grid, row + 1, col) + paths(grid, row, col + 1)\n    }\n\n    paths(&grid, 0, 0)\n}\n",
  "memo": "pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {\n    /// Broj puteva od polja (row, col) do donjeg desnog ugla.\n    fn paths(row: usize, col: usize, memo: &mut [Vec<Option<i32>>]) -> i32 {\n        // Van tabele: ovuda se do cilja ne stiže.\n        if row == memo.len() || col == memo[0].len() {\n            return 0;\n        }\n        // Poznat odgovor: prepreka, cilj ili polje na kom smo već bili.\n        if let Some(ways) = memo[row][col] {\n            return ways;\n        }\n        let down = paths(row + 1, col, memo);\n        let right = paths(row, col + 1, memo);\n        // Zbir staje u i32: dovde se stiglo od starta, pa svaki put odavde\n        // do cilja ulazi i u konačan odgovor, a on je ograničen.\n        memo[row][col] = Some(down + right);\n        down + right\n    }\n\n    // Za prepreku se odgovor zna odmah: nula. Nula je i pravi odgovor za\n    // ćorsokak, pa ne sme da znači \"nije računato\". Za to služi None.\n    let mut memo: Vec<Vec<Option<i32>>> = grid\n        .iter()\n        .map(|line| line.iter().map(|&x| (x == 1).then_some(0)).collect())\n        .collect();\n    // Cilj: jedan put, onaj koji je upravo stigao. Ako je na njemu\n    // prepreka, upisana nula ostaje.\n    memo[grid.len() - 1][grid[0].len() - 1].get_or_insert(1);\n\n    paths(0, 0, &mut memo)\n}\n",
  "one_row": "pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {\n    // Red iznad tabele: samo jedan put, i to onaj koji ulazi u start.\n    let mut ways = vec![0_i32; grid[0].len()];\n    ways[0] = 1;\n\n    for line in &grid {\n        // Broj puteva do levog suseda. Levo od prve kolone nema ničega.\n        let mut left = 0_i32;\n        for (above, &cell) in ways.iter_mut().zip(line) {\n            // Odozgo plus sleva. Polje iz kog se ne može do cilja ume da\n            // ima ogroman broj, ali on ne ulazi u odgovor, pa sme da se\n            // prelije.\n            let sum = above.wrapping_add(left);\n            // Prepreka briše zbir. Za cell = 1 je maska 0, a za cell = 0\n            // je -1, dakle same jedinice. Ovo je \"if\" bez grananja, jer\n            // procesor ne može da pogodi gde su prepreke.\n            left = sum & (cell - 1);\n            // Broj iz gornjeg reda više ne treba nikome.\n            *above = left;\n        }\n    }\n\n    ways[ways.len() - 1]\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 3,
    "brute_force": 111.3,
    "memo": 200.2,
    "around_obstacles": 245.8,
    "one_row": 96.8
   },
   {
    "n": 5,
    "brute_force": 541.1,
    "memo": 372.4,
    "around_obstacles": 451.5,
    "one_row": 130.2
   },
   {
    "n": 8,
    "brute_force": 22264.8,
    "memo": 786.6,
    "around_obstacles": 746.9,
    "one_row": 193.2
   },
   {
    "n": 10,
    "brute_force": 352559.1,
    "memo": 1264,
    "around_obstacles": 1040.2,
    "one_row": 239
   },
   {
    "n": 30,
    "brute_force": null,
    "memo": 9156.2,
    "around_obstacles": 8253.7,
    "one_row": 1001.3
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 92072.5,
    "around_obstacles": 56236.9,
    "one_row": 8984
   }
  ],
  "many": [
   {
    "n": 3,
    "brute_force": 112.4,
    "memo": 209.6,
    "around_obstacles": 245.3,
    "one_row": 97.6
   },
   {
    "n": 5,
    "brute_force": 319.1,
    "memo": 346,
    "around_obstacles": 538.5,
    "one_row": 130.5
   },
   {
    "n": 8,
    "brute_force": 4448.2,
    "memo": 701.6,
    "around_obstacles": 1047.2,
    "one_row": 193.6
   },
   {
    "n": 10,
    "brute_force": 22183,
    "memo": 1072.2,
    "around_obstacles": 1896.9,
    "one_row": 240.7
   },
   {
    "n": 30,
    "brute_force": null,
    "memo": 7016.3,
    "around_obstacles": 44032.8,
    "one_row": 999.2
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 56279.7,
    "around_obstacles": null,
    "one_row": 8991.2
   }
  ],
  "corridor": [
   {
    "n": 3,
    "brute_force": 81.1,
    "memo": 173.1,
    "around_obstacles": 339.4,
    "one_row": 97.1
   },
   {
    "n": 5,
    "brute_force": 119.8,
    "memo": 265.9,
    "around_obstacles": 805.2,
    "one_row": 131.7
   },
   {
    "n": 8,
    "brute_force": 176.8,
    "memo": 424.4,
    "around_obstacles": 2699.6,
    "one_row": 194
   },
   {
    "n": 10,
    "brute_force": 212.9,
    "memo": 593.8,
    "around_obstacles": 5940.8,
    "one_row": 239.7
   },
   {
    "n": 30,
    "brute_force": 648.9,
    "memo": 2598.6,
    "around_obstacles": 462243.8,
    "one_row": 1002.4
   },
   {
    "n": 100,
    "brute_force": 3488.1,
    "memo": 13100.9,
    "around_obstacles": null,
    "one_row": 9413.6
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
     "Binomial coefficients",
     "binomni-koeficijenti.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Inclusion-exclusion",
     "ukljucivanje-i-iskljucivanje.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "Slice",
     "isecak.html"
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
