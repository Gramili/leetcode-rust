// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {\n    /// Broji `E` dok ne naiđe na zid ili dok polja ne nestane.\n    fn look(cells: impl Iterator<Item = char>) -> i32 {\n        cells\n            .take_while(|&cell| cell != 'W')\n            .map(|cell| i32::from(cell == 'E'))\n            .sum()\n    }\n\n    let (rows, cols) = (grid.len(), grid[0].len());\n    let mut best = 0;\n    for r in 0..rows {\n        for c in 0..cols {\n            // na zid i na slovo E ništa ne sme da se stavi\n            if grid[r][c] != '0' {\n                continue;\n            }\n            // levo i gore se ide unazad, od polja ka ivici\n            let left = look((0..c).rev().map(|i| grid[r][i]));\n            let right = look((c + 1..cols).map(|i| grid[r][i]));\n            let up = look((0..r).rev().map(|i| grid[i][c]));\n            let down = look((r + 1..rows).map(|i| grid[i][c]));\n            best = best.max(left + right + up + down);\n        }\n    }\n    best\n}\n",
  "column_close": "pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {\n    // u deonici još nema praznog polja; zbir sa bilo čim ostaje negativan\n    const NONE: i32 = i32::MIN / 2;\n\n    let cols = grid[0].len();\n    // za otvorenu deonicu svake kolone: koliko je E do sada prošlo,\n    // i najveći broj iz reda među njenim praznim poljima\n    let mut enemies = vec![0; cols];\n    let mut top = vec![NONE; cols];\n    let mut best = 0;\n    for row in &grid {\n        let mut start = 0;\n        // delovi reda između zidova; deo sme da bude i prazan\n        for part in row.split(|&cell| cell == 'W') {\n            let end = start + part.len();\n            let targets = part.iter().filter(|&&cell| cell == 'E');\n            let hits = targets.count() as i32;\n            let counts = &mut enemies[start..end];\n            let highs = &mut top[start..end];\n            let columns = part.iter().zip(counts).zip(highs);\n            for ((&cell, count), high) in columns {\n                // bez grananja po sadržaju: obe vrednosti se uvek upišu\n                *count += i32::from(cell == 'E');\n                *high = (*high).max(if cell == '0' { hits } else { NONE });\n            }\n            // iza dela je zid, osim na kraju reda: tu se kolona zatvara\n            if end < cols {\n                best = best.max(top[end] + enemies[end]);\n                enemies[end] = 0;\n                top[end] = NONE;\n            }\n            start = end + 1;\n        }\n    }\n    // donja ivica zatvara sve što je ostalo otvoreno\n    let open = top.iter().zip(&enemies).map(|(high, count)| high + count);\n    open.fold(best, i32::max)\n}\n",
  "four_passes": "pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {\n    /// Brojač posle još jednog polja: zid ga vraća na nulu, `E` ga uveća.\n    fn step(count: i32, cell: char) -> i32 {\n        match cell {\n            'W' => 0,\n            'E' => count + 1,\n            _ => count,\n        }\n    }\n\n    let (rows, cols) = (grid.len(), grid[0].len());\n    // zbir onoga što se sa polja vidi u do sada obrađenim smerovima\n    let mut seen = vec![vec![0; cols]; rows];\n\n    // vodoravno: jedan brojač ide kroz red\n    for (row, sums) in grid.iter().zip(&mut seen) {\n        let mut left = 0;\n        for c in 0..cols {\n            left = step(left, row[c]);\n            sums[c] += left;\n        }\n        let mut right = 0;\n        for c in (0..cols).rev() {\n            right = step(right, row[c]);\n            sums[c] += right;\n        }\n    }\n\n    // uspravno: brojač za svaku kolonu, a čita se i dalje po redovima\n    let mut above = vec![0; cols];\n    for r in 0..rows {\n        for c in 0..cols {\n            above[c] = step(above[c], grid[r][c]);\n            seen[r][c] += above[c];\n        }\n    }\n    let mut below = vec![0; cols];\n    let mut best = 0;\n    for r in (0..rows).rev() {\n        for c in 0..cols {\n            below[c] = step(below[c], grid[r][c]);\n            // ovo je četvrti smer, pa je zbir za polje gotov\n            if grid[r][c] == '0' {\n                best = best.max(seen[r][c] + below[c]);\n            }\n        }\n    }\n    best\n}\n",
  "one_pass": "pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (grid.len(), grid[0].len());\n    let mut row_hits = 0;\n    let mut col_hits = vec![0; cols];\n    let mut best = 0;\n    for r in 0..rows {\n        for c in 0..cols {\n            if grid[r][c] == 'W' {\n                continue;\n            }\n            // levo je zid ili ivica: ovde počinje nova deonica reda\n            if c == 0 || grid[r][c - 1] == 'W' {\n                let ahead = grid[r][c..].iter();\n                let part = ahead.take_while(|&&cell| cell != 'W');\n                row_hits = part.filter(|&&cell| cell == 'E').count();\n            }\n            // iznad je zid ili ivica: nova deonica kolone\n            if r == 0 || grid[r - 1][c] == 'W' {\n                let ahead = grid[r..].iter().map(|row| row[c]);\n                let part = ahead.take_while(|&cell| cell != 'W');\n                col_hits[c] = part.filter(|&cell| cell == 'E').count();\n            }\n            // oba broja važe do sledećeg zida, pa se ovde samo saberu\n            if grid[r][c] == '0' {\n                best = best.max(row_hits + col_hits[c]);\n            }\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 5,
    "brute_force": 636,
    "four_passes": 1036.6,
    "one_pass": 477.7,
    "column_close": 311.3
   },
   {
    "n": 10,
    "brute_force": 3013.7,
    "four_passes": 3284.3,
    "one_pass": 1621.7,
    "column_close": 813.5
   },
   {
    "n": 30,
    "brute_force": 29554.4,
    "four_passes": 25043.8,
    "one_pass": 12590.6,
    "column_close": 5459.3
   },
   {
    "n": 100,
    "brute_force": 336426.3,
    "four_passes": 266785.6,
    "one_pass": 131945.9,
    "column_close": 53229.7
   },
   {
    "n": 500,
    "brute_force": 8883374,
    "four_passes": 6822354.5,
    "one_pass": 3236472,
    "column_close": 1248451.4
   }
  ],
  "open": [
   {
    "n": 5,
    "brute_force": 414.9,
    "four_passes": 849.6,
    "one_pass": 355.5,
    "column_close": 249.2
   },
   {
    "n": 10,
    "brute_force": 2534.1,
    "four_passes": 2795.6,
    "one_pass": 1155.7,
    "column_close": 497.2
   },
   {
    "n": 30,
    "brute_force": 56961.4,
    "four_passes": 21368.8,
    "one_pass": 9002.1,
    "column_close": 2362
   },
   {
    "n": 100,
    "brute_force": 1789553,
    "four_passes": 224445.5,
    "one_pass": 95473.3,
    "column_close": 18212.2
   },
   {
    "n": 500,
    "brute_force": 250296054,
    "four_passes": 5789662.5,
    "one_pass": 2441356.2,
    "column_close": 358159
   }
  ],
  "walls": [
   {
    "n": 5,
    "brute_force": 462.1,
    "four_passes": 1025.3,
    "one_pass": 501.6,
    "column_close": 379.8
   },
   {
    "n": 10,
    "brute_force": 1809.9,
    "four_passes": 3466.8,
    "one_pass": 1755,
    "column_close": 1133.4
   },
   {
    "n": 30,
    "brute_force": 14955.6,
    "four_passes": 26662.2,
    "one_pass": 13403,
    "column_close": 8160.8
   },
   {
    "n": 100,
    "brute_force": 149988.3,
    "four_passes": 284968.4,
    "one_pass": 141327.4,
    "column_close": 84920.2
   },
   {
    "n": 500,
    "brute_force": 4011591,
    "four_passes": 7305842.5,
    "one_pass": 3470801.3,
    "column_close": 2061630.8
   }
  ],
  "full": [
   {
    "n": 5,
    "brute_force": 225.1,
    "four_passes": 667.6,
    "one_pass": 303.9,
    "column_close": 249.4
   },
   {
    "n": 10,
    "brute_force": 672.3,
    "four_passes": 1700.5,
    "one_pass": 890.4,
    "column_close": 497.7
   },
   {
    "n": 30,
    "brute_force": 4560.9,
    "four_passes": 10078.4,
    "one_pass": 6203.2,
    "column_close": 2372.3
   },
   {
    "n": 100,
    "brute_force": 41761.5,
    "four_passes": 86197.2,
    "one_pass": 62363.8,
    "column_close": 18211.1
   },
   {
    "n": 500,
    "brute_force": 1143285.3,
    "four_passes": 2248813.5,
    "one_pass": 1590336,
    "column_close": 357906.9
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
     "Matrix",
     "matrica.html"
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "fold",
     "fold.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "match",
     "match.html"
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
     "split",
     "split.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
