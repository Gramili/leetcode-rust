// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "border_bfs": "use std::collections::VecDeque;\n\npub fn solve(board: &mut Vec<Vec<char>>) {\n    let (rows, cols) = (board.len(), board[0].len());\n    // U red ulaze mesta, a polje se označi pri ulasku, ne pri izlasku.\n    let mut queue = VecDeque::new();\n    for (r, row) in board.iter_mut().enumerate() {\n        for (c, cell) in row.iter_mut().enumerate() {\n            let edge = r == 0 || c == 0 || r == rows - 1 || c == cols - 1;\n            if edge && *cell == 'O' {\n                *cell = 'S';\n                queue.push_back((r, c));\n            }\n        }\n    }\n    // Uzima se najstarije mesto: prvo svi susedi ivice, pa njihovi...\n    while let Some((r, c)) = queue.pop_front() {\n        let around = [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ];\n        for (nr, nc) in around {\n            // get ne pada van table: usize::MAX i rows daju None.\n            if board.get(nr).and_then(|row| row.get(nc)) == Some(&'O') {\n                board[nr][nc] = 'S';\n                queue.push_back((nr, nc));\n            }\n        }\n    }\n    for row in board.iter_mut() {\n        for cell in row.iter_mut() {\n            *cell = if *cell == 'S' { 'O' } else { 'X' };\n        }\n    }\n}\n",
  "border_dfs": "pub fn solve(board: &mut Vec<Vec<char>>) {\n    // Polje koje je O postaje S (sigurno) i čeka na steku da se\n    // pogledaju njegovi susedi. Polje se označi pre nego što uđe na\n    // stek, pa nijedno ne uđe dvaput.\n    type Stack = Vec<(u16, u16)>;\n    fn put(board: &mut [Vec<char>], stack: &mut Stack, r: usize, c: usize) {\n        if board[r][c] == 'O' {\n            board[r][c] = 'S';\n            stack.push((r as u16, c as u16));\n        }\n    }\n\n    let (rows, cols) = (board.len(), board[0].len());\n    // Mesto staje u dva u16, jer tabla ima najviše 200 redova. Upola\n    // manji stek je i osetno brži kad je cela tabla jedna oblast.\n    let mut stack = Vec::new();\n    // Četiri ivice. Uglovi se pogledaju dvaput, ali drugi put već su S.\n    for r in 0..rows {\n        put(board, &mut stack, r, 0);\n        put(board, &mut stack, r, cols - 1);\n    }\n    for c in 0..cols {\n        put(board, &mut stack, 0, c);\n        put(board, &mut stack, rows - 1, c);\n    }\n    // Uvek se nastavlja od poslednjeg dodatog polja: to je dubina.\n    while let Some((r, c)) = stack.pop() {\n        let (r, c) = (r as usize, c as usize);\n        // Četiri suseda, svaki samo ako postoji.\n        if r > 0 {\n            put(board, &mut stack, r - 1, c);\n        }\n        if r + 1 < rows {\n            put(board, &mut stack, r + 1, c);\n        }\n        if c > 0 {\n            put(board, &mut stack, r, c - 1);\n        }\n        if c + 1 < cols {\n            put(board, &mut stack, r, c + 1);\n        }\n    }\n    // S se vraća u O, a svako preostalo O je opkoljeno i postaje X.\n    for row in board.iter_mut() {\n        for cell in row.iter_mut() {\n            *cell = if *cell == 'S' { 'O' } else { 'X' };\n        }\n    }\n}\n",
  "repeated_sweeps": "pub fn solve(board: &mut Vec<Vec<char>>) {\n    // Da li polje ima sigurnog suseda. Van table se računa kao sigurno,\n    // pa O na ivici ne traži poseban slučaj.\n    fn beside_safe(board: &[Vec<char>], r: usize, c: usize) -> bool {\n        let around = [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ];\n        around.iter().any(|&(nr, nc)| {\n            board\n                .get(nr)\n                .and_then(|row| row.get(nc))\n                .is_none_or(|&v| v == 'S')\n        })\n    }\n\n    let (rows, cols) = (board.len(), board[0].len());\n    let mut changed = true;\n    while changed {\n        changed = false;\n        // Prolaz napred širi oznaku nadole i udesno, a prolaz nazad\n        // nagore i ulevo. Put koji krivuda traži mnogo prolaza.\n        for back in [false, true] {\n            for i in 0..rows {\n                let r = if back { rows - 1 - i } else { i };\n                for j in 0..cols {\n                    let c = if back { cols - 1 - j } else { j };\n                    if board[r][c] == 'O' && beside_safe(board, r, c) {\n                        board[r][c] = 'S';\n                        changed = true;\n                    }\n                }\n            }\n        }\n    }\n    for row in board.iter_mut() {\n        for cell in row.iter_mut() {\n            *cell = if *cell == 'S' { 'O' } else { 'X' };\n        }\n    }\n}\n",
  "union_find": "pub fn solve(board: &mut Vec<Vec<char>>) {\n    // Koren skupa, uz skraćivanje puta: svaki čvor se usput preveže na\n    // dedu.\n    fn root(parent: &mut [usize], mut node: usize) -> usize {\n        while parent[node] != node {\n            parent[node] = parent[parent[node]];\n            node = parent[node];\n        }\n        node\n    }\n    // Dva skupa postaju jedan; manji se kači ispod većeg.\n    fn join(parent: &mut [usize], size: &mut [usize], a: usize, b: usize) {\n        let (a, b) = (root(parent, a), root(parent, b));\n        if a == b {\n            return;\n        }\n        let (big, small) = if size[a] >= size[b] { (a, b) } else { (b, a) };\n        parent[small] = big;\n        size[big] += size[small];\n    }\n\n    let (rows, cols) = (board.len(), board[0].len());\n    // Polje (r, c) je čvor r · cols + c; poslednji čvor je ivica.\n    let edge = rows * cols;\n    let mut parent: Vec<usize> = (0..=edge).collect();\n    let mut size = vec![1; edge + 1];\n    for r in 0..rows {\n        for c in 0..cols {\n            if board[r][c] != 'O' {\n                continue;\n            }\n            let node = r * cols + c;\n            if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {\n                join(&mut parent, &mut size, node, edge);\n            }\n            // Dovoljno je gledati desno i dole: gornjeg i levog suseda\n            // je spojio njihov sopstveni red petlje.\n            if c + 1 < cols && board[r][c + 1] == 'O' {\n                join(&mut parent, &mut size, node, node + 1);\n            }\n            if r + 1 < rows && board[r + 1][c] == 'O' {\n                join(&mut parent, &mut size, node, node + cols);\n            }\n        }\n    }\n    let safe = root(&mut parent, edge);\n    for (r, row) in board.iter_mut().enumerate() {\n        for (c, cell) in row.iter_mut().enumerate() {\n            if *cell == 'O' && root(&mut parent, r * cols + c) != safe {\n                *cell = 'X';\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "repeated_sweeps": 218.5,
    "border_dfs": 254.7,
    "border_bfs": 279.2,
    "union_find": 301.6
   },
   {
    "n": 10,
    "repeated_sweeps": 873.9,
    "border_dfs": 606.2,
    "border_bfs": 685.5,
    "union_find": 917.7
   },
   {
    "n": 30,
    "repeated_sweeps": 34051.7,
    "border_dfs": 3260.7,
    "border_bfs": 4653.7,
    "union_find": 17217.8
   },
   {
    "n": 100,
    "repeated_sweeps": 745254,
    "border_dfs": 20273.3,
    "border_bfs": 29582.1,
    "union_find": 232803
   },
   {
    "n": 200,
    "repeated_sweeps": 4458392,
    "border_dfs": 46166.1,
    "border_bfs": 81197.8,
    "union_find": 979212.7
   }
  ],
  "all_o": [
   {
    "n": 5,
    "repeated_sweeps": 208.8,
    "border_dfs": 454,
    "border_bfs": 436.2,
    "union_find": 546.7
   },
   {
    "n": 10,
    "repeated_sweeps": 669.8,
    "border_dfs": 1097,
    "border_bfs": 1345.2,
    "union_find": 1956.3
   },
   {
    "n": 30,
    "repeated_sweeps": 4893.2,
    "border_dfs": 8005.4,
    "border_bfs": 10151.6,
    "union_find": 16396.8
   },
   {
    "n": 100,
    "repeated_sweeps": 53724.9,
    "border_dfs": 80709.1,
    "border_bfs": 102639.5,
    "union_find": 175644.6
   },
   {
    "n": 200,
    "repeated_sweeps": 206572.6,
    "border_dfs": 328252.7,
    "border_bfs": 409081,
    "union_find": 888000.3
   }
  ],
  "snake": [
   {
    "n": 5,
    "repeated_sweeps": 211.7,
    "border_dfs": 167.2,
    "border_bfs": 183.2,
    "union_find": 233.2
   },
   {
    "n": 10,
    "repeated_sweeps": 1299.9,
    "border_dfs": 436.2,
    "border_bfs": 538.6,
    "union_find": 723.5
   },
   {
    "n": 30,
    "repeated_sweeps": 26808.7,
    "border_dfs": 3923.1,
    "border_bfs": 5005.7,
    "union_find": 6772.1
   },
   {
    "n": 100,
    "repeated_sweeps": 922994.2,
    "border_dfs": 41687.2,
    "border_bfs": 53662.1,
    "union_find": 76695.7
   },
   {
    "n": 200,
    "repeated_sweeps": 7142005.5,
    "border_dfs": 164894.7,
    "border_bfs": 211100.2,
    "union_find": 496394.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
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
     "Union-Find",
     "disjunktni-skupovi.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "get",
     "get.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
