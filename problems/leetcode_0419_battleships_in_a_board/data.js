// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cells_minus_links": "pub fn count_battleships(board: Vec<Vec<char>>) -> i32 {\n    let mut ships = 0;\n    for (r, row) in board.iter().enumerate() {\n        // Polja u ovom redu.\n        ships += row.iter().filter(|&&cell| cell == 'X').count();\n        // Dodiri levo-desno: dva uzastopna X u istom redu.\n        ships -= row.windows(2).filter(|pair| pair == &['X', 'X']).count();\n        if r > 0 {\n            // Dodiri gore-dole: X u istoj koloni gornjeg reda.\n            let pairs = row.iter().zip(&board[r - 1]);\n            ships -= pairs.filter(|&pair| pair == (&'X', &'X')).count();\n        }\n    }\n    ships as i32\n}\n",
  "flood_seen": "pub fn count_battleships(board: Vec<Vec<char>>) -> i32 {\n    let (rows, cols) = (board.len(), board[0].len());\n    let mut seen = vec![vec![false; cols]; rows];\n    let mut stack = Vec::new();\n    let mut ships = 0;\n    for r in 0..rows {\n        for c in 0..cols {\n            if board[r][c] != 'X' || seen[r][c] {\n                continue;\n            }\n            // Neviđeno polje broda pripada brodu koji još nije brojan.\n            ships += 1;\n            seen[r][c] = true;\n            stack.push((r, c));\n            while let Some((r, c)) = stack.pop() {\n                for (y, x) in [\n                    (r.wrapping_sub(1), c),\n                    (r + 1, c),\n                    (r, c.wrapping_sub(1)),\n                    (r, c + 1),\n                ] {\n                    // Van table nema ničega; wrapping_sub ispod nule da\n                    // ogroman broj, pa ga odbije ista provera.\n                    let inside = y < rows && x < cols;\n                    if inside && board[y][x] == 'X' && !seen[y][x] {\n                        seen[y][x] = true;\n                        stack.push((y, x));\n                    }\n                }\n            }\n        }\n    }\n    ships\n}\n",
  "ship_starts": "use std::iter::repeat;\n\npub fn count_battleships(board: Vec<Vec<char>>) -> i32 {\n    // Koliko brodova počinje u redu `row`, ako je iznad njega red `above`.\n    fn starts<'a>(row: &[char], above: impl Iterator<Item = &'a char>) -> i32 {\n        // Levo od prvog polja nema ničega.\n        let mut left = '.';\n        let mut count = 0;\n        for (&cell, &up) in row.iter().zip(above) {\n            // Sva tri uslova se izračunaju, bez grananja, pa prevodilac\n            // može da obradi više polja jednom naredbom.\n            let start = (cell == 'X') & (left != 'X') & (up != 'X');\n            count += i32::from(start);\n            left = cell;\n        }\n        count\n    }\n\n    // Iznad prvog reda je zamišljeno prazno, koliko god da je širok.\n    let mut ships = starts(&board[0], repeat(&'.'));\n    for pair in board.windows(2) {\n        ships += starts(&pair[1], pair[0].iter());\n    }\n    ships\n}\n",
  "sink": "pub fn count_battleships(mut board: Vec<Vec<char>>) -> i32 {\n    let mut ships = 0;\n    for r in 0..board.len() {\n        for c in 0..board[0].len() {\n            if board[r][c] != 'X' {\n                continue;\n            }\n            ships += 1;\n            // Tabla se čita odozgo i sleva, pa je ovo početak broda.\n            // Ostatak je ili desno, ili dole.\n            let right = &mut board[r][c..];\n            for cell in right.iter_mut().take_while(|x| **x == 'X') {\n                *cell = '.';\n            }\n            let below = &mut board[r + 1..];\n            for row in below.iter_mut().take_while(|row| row[c] == 'X') {\n                row[c] = '.';\n            }\n        }\n    }\n    ships\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "flood_seen": 268,
    "sink": 89.4,
    "cells_minus_links": 84.3,
    "ship_starts": 78.2,
    "branchy": 88.3
   },
   {
    "n": 5,
    "flood_seen": 498.5,
    "sink": 158.9,
    "cells_minus_links": 150.1,
    "ship_starts": 132.2,
    "branchy": 169
   },
   {
    "n": 10,
    "flood_seen": 1515.1,
    "sink": 554,
    "cells_minus_links": 333.6,
    "ship_starts": 242.5,
    "branchy": 486.7
   },
   {
    "n": 30,
    "flood_seen": 9604.3,
    "sink": 3831.5,
    "cells_minus_links": 1852.5,
    "ship_starts": 1064.7,
    "branchy": 3508.5
   },
   {
    "n": 100,
    "flood_seen": 98909.1,
    "sink": 41426.9,
    "cells_minus_links": 17254.9,
    "ship_starts": 8632.1,
    "branchy": 37898.8
   },
   {
    "n": 200,
    "flood_seen": 381673.1,
    "sink": 160503.3,
    "cells_minus_links": 58703.4,
    "ship_starts": 26589.8,
    "branchy": 144380.7
   }
  ],
  "empty": [
   {
    "n": 3,
    "flood_seen": 177.5,
    "sink": 72.2,
    "cells_minus_links": 84.2,
    "ship_starts": 78,
    "branchy": 73.4
   },
   {
    "n": 5,
    "flood_seen": 263.1,
    "sink": 117,
    "cells_minus_links": 151.6,
    "ship_starts": 138.3,
    "branchy": 125.7
   },
   {
    "n": 10,
    "flood_seen": 584.1,
    "sink": 279.1,
    "cells_minus_links": 336.2,
    "ship_starts": 246.3,
    "branchy": 297.2
   },
   {
    "n": 30,
    "flood_seen": 2192.1,
    "sink": 1347.6,
    "cells_minus_links": 1857,
    "ship_starts": 1066.5,
    "branchy": 1598.3
   },
   {
    "n": 100,
    "flood_seen": 17784.6,
    "sink": 12565.6,
    "cells_minus_links": 14658.4,
    "ship_starts": 6204.5,
    "branchy": 15468.9
   },
   {
    "n": 200,
    "flood_seen": 66593.9,
    "sink": 52700.3,
    "cells_minus_links": 58323.9,
    "ship_starts": 25966.1,
    "branchy": 64137.3
   }
  ],
  "rows": [
   {
    "n": 3,
    "flood_seen": 274.7,
    "sink": 77.3,
    "cells_minus_links": 83.9,
    "ship_starts": 78.3,
    "branchy": 76.1
   },
   {
    "n": 5,
    "flood_seen": 466,
    "sink": 128.5,
    "cells_minus_links": 150,
    "ship_starts": 132.3,
    "branchy": 127.7
   },
   {
    "n": 10,
    "flood_seen": 1186.9,
    "sink": 320,
    "cells_minus_links": 334.8,
    "ship_starts": 244.3,
    "branchy": 314.1
   },
   {
    "n": 30,
    "flood_seen": 7845.1,
    "sink": 1760.8,
    "cells_minus_links": 1859,
    "ship_starts": 1066.7,
    "branchy": 1864.8
   },
   {
    "n": 100,
    "flood_seen": 78149.7,
    "sink": 16439.6,
    "cells_minus_links": 14695.4,
    "ship_starts": 6207.6,
    "branchy": 18109.7
   },
   {
    "n": 200,
    "flood_seen": 307775.4,
    "sink": 66471.7,
    "cells_minus_links": 58413.2,
    "ship_starts": 25913.1,
    "branchy": 74498.1
   }
  ],
  "columns": [
   {
    "n": 3,
    "flood_seen": 271.7,
    "sink": 78.7,
    "cells_minus_links": 83.9,
    "ship_starts": 78.1,
    "branchy": 75.4
   },
   {
    "n": 5,
    "flood_seen": 459.4,
    "sink": 132.4,
    "cells_minus_links": 150.2,
    "ship_starts": 132.8,
    "branchy": 127.9
   },
   {
    "n": 10,
    "flood_seen": 1162.3,
    "sink": 317,
    "cells_minus_links": 334.8,
    "ship_starts": 243.8,
    "branchy": 324.6
   },
   {
    "n": 30,
    "flood_seen": 7630.1,
    "sink": 1847.6,
    "cells_minus_links": 1852.7,
    "ship_starts": 1064.4,
    "branchy": 1859.3
   },
   {
    "n": 100,
    "flood_seen": 75240.6,
    "sink": 18759.2,
    "cells_minus_links": 14795.7,
    "ship_starts": 6221.3,
    "branchy": 17588.2
   },
   {
    "n": 200,
    "flood_seen": 303574.6,
    "sink": 77602.8,
    "cells_minus_links": 58420.1,
    "ship_starts": 25897.7,
    "branchy": 71684.6
   }
  ],
  "checker": [
   {
    "n": 3,
    "flood_seen": 265.1,
    "sink": 79.9,
    "cells_minus_links": 84,
    "ship_starts": 78.2,
    "branchy": 75.4
   },
   {
    "n": 5,
    "flood_seen": 455.1,
    "sink": 135.1,
    "cells_minus_links": 150.1,
    "ship_starts": 132.8,
    "branchy": 129.6
   },
   {
    "n": 10,
    "flood_seen": 1219.1,
    "sink": 340.4,
    "cells_minus_links": 335.5,
    "ship_starts": 244.6,
    "branchy": 351.3
   },
   {
    "n": 30,
    "flood_seen": 10755.4,
    "sink": 2050.8,
    "cells_minus_links": 1852.6,
    "ship_starts": 1069,
    "branchy": 1867.2
   },
   {
    "n": 100,
    "flood_seen": 80248,
    "sink": 20371,
    "cells_minus_links": 14662.5,
    "ship_starts": 6151,
    "branchy": 17593.8
   },
   {
    "n": 200,
    "flood_seen": 314375,
    "sink": 83699.5,
    "cells_minus_links": 57871.5,
    "ship_starts": 25478.2,
    "branchy": 71473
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
     "In-place modification",
     "izmena-u-mestu.html"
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
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "take_while",
     "take-while.html"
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
