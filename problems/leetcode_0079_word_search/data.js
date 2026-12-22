// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_board": "pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {\n    /// `from` su polja na kojima sme da stoji prvo slovo ostatka, a `free`\n    /// polja koja još nisu iskorišćena.\n    fn search(masks: &[u64], from: u64, free: u64, width: usize) -> bool {\n        let [mask, rest @ ..] = masks else {\n            return true;\n        };\n        // Dozvoljeno, sa pravim slovom i slobodno: sve tri provere odjednom.\n        let mut spots = from & mask & free;\n        while spots != 0 {\n            // Najniža jedinica je jedno polje; sledeći red je skida.\n            let spot = spots & spots.wrapping_neg();\n            spots ^= spot;\n            // Desno, levo, dole, gore. Ništa ne može da pređe u drugi red,\n            // jer je na kraju svakog reda jedan bit bez slova.\n            let near = spot << 1 | spot >> 1 | spot << width | spot >> width;\n            if search(rest, near, free ^ spot, width) {\n                return true;\n            }\n        }\n        false\n    }\n\n    // Red zauzima jedan bit više nego što ima polja. Zadatak dozvoljava\n    // tablu do 6 × 6, dakle najviše 42 bita.\n    let width = board[0].len() + 1;\n    assert!(board.len() * width <= 64, \"tabla ne staje u 64 bita\");\n\n    // Jednim prolazom kroz tablu: za svako slovo polja na kojima stoji.\n    let mut cells_of = [0_u64; 128];\n    for (row, at) in board.iter().zip((0..).step_by(width)) {\n        for (&cell, bit) in row.iter().zip(at..) {\n            cells_of[cell as usize] |= 1 << bit;\n        }\n    }\n\n    // Za svako slovo reči, redom: gde sve na tabli može da se nađe.\n    let masks: Vec<u64> = word.bytes().map(|c| cells_of[usize::from(c)]).collect();\n\n    // Na početku su dozvoljena sva polja i sva su slobodna.\n    search(&masks, !0, !0, width)\n}\n",
  "mark_in_board": "pub fn exist(mut board: Vec<Vec<char>>, word: String) -> bool {\n    fn search(board: &mut [Vec<char>], (r, c): (usize, usize), rest: &[char]) -> bool {\n        let [first, rest @ ..] = rest else {\n            return true;\n        };\n        // get_mut daje polje na mestu, ili None ako je van table.\n        let cell = board.get_mut(r).and_then(|row| row.get_mut(c));\n        let Some(cell) = cell.filter(|cell| **cell == *first) else {\n            return false;\n        };\n\n        // Tačka nije slovo, pa ovo polje do povlačenja ne odgovara ničemu.\n        // Zato za posećena polja ne treba poseban uslov.\n        *cell = '.';\n        let found = [\n            (r, c + 1),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r.wrapping_sub(1), c),\n        ]\n        .into_iter()\n        .any(|next| search(board, next, rest));\n        // Povlačenje: vrati slovo koje je tu stajalo.\n        board[r][c] = *first;\n        found\n    }\n\n    let letters: Vec<char> = word.chars().collect();\n    let (rows, cols) = (board.len(), board[0].len());\n    (0..rows)\n        .flat_map(|r| (0..cols).map(move |c| (r, c)))\n        .any(|start| search(&mut board, start, &letters))\n}\n",
  "reachable_first": "pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {\n    fn around(cells: u64, width: usize) -> u64 {\n        cells << 1 | cells >> 1 | cells << width | cells >> width\n    }\n\n    fn search(masks: &[u64], from: u64, free: u64, width: usize) -> bool {\n        let [mask, rest @ ..] = masks else {\n            return true;\n        };\n        let mut spots = from & mask & free;\n        while spots != 0 {\n            let spot = spots & spots.wrapping_neg();\n            spots ^= spot;\n            if search(rest, around(spot, width), free ^ spot, width) {\n                return true;\n            }\n        }\n        false\n    }\n\n    let width = board[0].len() + 1;\n    assert!(board.len() * width <= 64, \"tabla ne staje u 64 bita\");\n\n    // Jednim prolazom kroz tablu: za svako slovo polja na kojima stoji.\n    let mut cells_of = [0_u64; 128];\n    for (row, at) in board.iter().zip((0..).step_by(width)) {\n        for (&cell, bit) in row.iter().zip(at..) {\n            cells_of[cell as usize] |= 1 << bit;\n        }\n    }\n\n    // Prva provera: reč ne sme da traži neko slovo više puta nego što ga\n    // tabla ima. Svako slovo reči potroši po jedan bit.\n    let mut unused = cells_of;\n    for letter in word.bytes() {\n        let cells = &mut unused[usize::from(letter)];\n        if *cells == 0 {\n            return false;\n        }\n        *cells &= *cells - 1;\n    }\n\n    let mut letters = word.into_bytes();\n    let rarity = |letter: &u8| cells_of[usize::from(*letter)].count_ones();\n    // Put važi u oba smera, pa krećemo od kraja sa ređim slovom.\n    if letters.last().map(rarity) < letters.first().map(rarity) {\n        letters.reverse();\n    }\n\n    // Druga provera, od poslednjeg slova unazad: zadrži samo polja sa kojih\n    // se do kraja reči stiže bar kad se polja smeju ponavljati.\n    let mut reach = !0;\n    let mut masks: Vec<u64> = letters\n        .iter()\n        .rev()\n        .map(|&letter| {\n            let cells = cells_of[usize::from(letter)] & reach;\n            reach = around(cells, width);\n            cells\n        })\n        .collect();\n    masks.reverse();\n\n    // Ako je prva maska prazna, pretraga se završava odmah.\n    search(&masks, !0, !0, width)\n}\n",
  "visited_table": "pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {\n    /// Da li od polja (r, c) može da se pročita ceo ostatak reči `rest`.\n    fn search(\n        board: &[Vec<char>],\n        visited: &mut [Vec<bool>],\n        (r, c): (usize, usize),\n        rest: &[char],\n    ) -> bool {\n        // Nema više slova: cela reč je pročitana.\n        let [first, rest @ ..] = rest else {\n            return true;\n        };\n        // Van table, pogrešno slovo ili već iskorišćeno polje. Indeks levo\n        // od nule je ogroman broj, pa get za njega vraća None.\n        let letter = board.get(r).and_then(|row| row.get(c));\n        if letter != Some(first) || visited[r][c] {\n            return false;\n        }\n\n        visited[r][c] = true;\n        // Sledeće slovo mora da bude na jednom od četiri susedna polja.\n        let found = [\n            (r, c + 1),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r.wrapping_sub(1), c),\n        ]\n        .into_iter()\n        .any(|next| search(board, visited, next, rest));\n        // Povlačenje: drugi put sme ponovo da iskoristi ovo polje.\n        visited[r][c] = false;\n        found\n    }\n\n    let letters: Vec<char> = word.chars().collect();\n    let (rows, cols) = (board.len(), board[0].len());\n    let mut visited = vec![vec![false; cols]; rows];\n\n    // Reč može da počne na bilo kom polju.\n    (0..rows)\n        .flat_map(|r| (0..cols).map(move |c| (r, c)))\n        .any(|start| search(&board, &mut visited, start, &letters))\n}\n"
 },
 "bench": {
  "planted": [
   {
    "n": 3,
    "visited_table": 479.8,
    "mark_in_board": 328,
    "bit_board": 278.4,
    "reachable_first": 296.9
   },
   {
    "n": 5,
    "visited_table": 691.6,
    "mark_in_board": 445.5,
    "bit_board": 256.5,
    "reachable_first": 260.9
   },
   {
    "n": 7,
    "visited_table": 812.1,
    "mark_in_board": 531.9,
    "bit_board": 285.8,
    "reachable_first": 280.3
   },
   {
    "n": 9,
    "visited_table": 940,
    "mark_in_board": 681.7,
    "bit_board": 303.6,
    "reachable_first": 303.1
   },
   {
    "n": 11,
    "visited_table": 1017,
    "mark_in_board": 734.4,
    "bit_board": 323.1,
    "reachable_first": 326.4
   },
   {
    "n": 13,
    "visited_table": 1092.2,
    "mark_in_board": 741.3,
    "bit_board": 343.3,
    "reachable_first": 344.3
   },
   {
    "n": 15,
    "visited_table": 1192.8,
    "mark_in_board": 870.3,
    "bit_board": 366.4,
    "reachable_first": 372
   }
  ],
  "corner": [
   {
    "n": 3,
    "visited_table": 2489,
    "mark_in_board": 1766,
    "bit_board": 786.3,
    "reachable_first": 246.7
   },
   {
    "n": 5,
    "visited_table": 7646.4,
    "mark_in_board": 5790.8,
    "bit_board": 2262,
    "reachable_first": 267.8
   },
   {
    "n": 7,
    "visited_table": 12199.3,
    "mark_in_board": 9271.2,
    "bit_board": 3797.9,
    "reachable_first": 288.7
   },
   {
    "n": 9,
    "visited_table": 22239.7,
    "mark_in_board": 16854.4,
    "bit_board": 6832.8,
    "reachable_first": 308.6
   },
   {
    "n": 11,
    "visited_table": 10572.2,
    "mark_in_board": 8062.6,
    "bit_board": 3183.6,
    "reachable_first": 326.8
   },
   {
    "n": 13,
    "visited_table": 36268.8,
    "mark_in_board": 27204.6,
    "bit_board": 10001,
    "reachable_first": 355.7
   },
   {
    "n": 15,
    "visited_table": 111752,
    "mark_in_board": 85743.9,
    "bit_board": 30515.4,
    "reachable_first": 376.8
   }
  ],
  "ends": [
   {
    "n": 3,
    "visited_table": 504.1,
    "mark_in_board": 299,
    "bit_board": 262.1,
    "reachable_first": 229.3
   },
   {
    "n": 5,
    "visited_table": 793,
    "mark_in_board": 535.3,
    "bit_board": 278.9,
    "reachable_first": 234
   },
   {
    "n": 7,
    "visited_table": 2096.5,
    "mark_in_board": 1532.1,
    "bit_board": 619.6,
    "reachable_first": 242
   },
   {
    "n": 9,
    "visited_table": 8839.8,
    "mark_in_board": 6657.8,
    "bit_board": 2408.5,
    "reachable_first": 248.6
   },
   {
    "n": 11,
    "visited_table": 38029.8,
    "mark_in_board": 28322,
    "bit_board": 9892.6,
    "reachable_first": 257.8
   },
   {
    "n": 13,
    "visited_table": 132241.6,
    "mark_in_board": 97947.1,
    "bit_board": 33841.2,
    "reachable_first": 267.6
   },
   {
    "n": 15,
    "visited_table": 381181.4,
    "mark_in_board": 279714.5,
    "bit_board": 99418.9,
    "reachable_first": 276.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "flat_map",
     "flat-map.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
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
