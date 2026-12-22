// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_rows": "/// Radi za najviše 32 kolone; zadatak ih dozvoljava 25.\npub fn game_of_life(board: &mut Vec<Vec<i32>>) {\n    // Kolona 0 je najviši od upisanih bitova, poslednja je bit 0.\n    fn pack(row: &[i32]) -> u32 {\n        row.iter().fold(0, |bits, &cell| bits << 1 | cell as u32)\n    }\n\n    let rows = board.len();\n    // Iznad prvog reda nema ničega, kao da je sve mrtvo.\n    let (mut above, mut here) = (0, pack(&board[0]));\n    for r in 0..rows {\n        // Red ispod još nije menjan. Stari oblik gornjeg čuva `above`.\n        let below = board.get(r + 1).map_or(0, |row| pack(row));\n        // Cifre broja živih suseda, posebno za svaku kolonu:\n        // jedinice, dvojke, i da li je bar jednom stiglo do četiri.\n        let (mut ones, mut twos, mut four) = (0_u32, 0_u32, 0_u32);\n        let sides = [above, below].map(|row| [row << 1, row, row >> 1]);\n        let middle = [here << 1, here >> 1];\n        for plane in sides.into_iter().flatten().chain(middle) {\n            // Sabiranje jednog bita, sa prenosom, u svim kolonama odjednom.\n            let carry = ones & plane;\n            ones ^= plane;\n            four |= twos & carry;\n            twos ^= carry;\n        }\n        // Tri suseda su 11, dva su 10. Kod dva odlučuje staro stanje.\n        let mut next = twos & !four & (ones | here);\n        for cell in board[r].iter_mut().rev() {\n            *cell = (next & 1) as i32;\n            next >>= 1;\n        }\n        (above, here) = (here, below);\n    }\n}\n",
  "full_copy": "/// Susedi se broje u kopiji, pa upisane promene nikome ne smetaju.\npub fn game_of_life(board: &mut Vec<Vec<i32>>) {\n    let old = board.clone();\n    let (rows, cols) = (board.len(), board[0].len());\n    for r in 0..rows {\n        for c in 0..cols {\n            // Kvadrat 3 × 3 oko polja, odsečen na ivici table.\n            let mut around = 0;\n            for row in &old[r.saturating_sub(1)..rows.min(r + 2)] {\n                for &cell in &row[c.saturating_sub(1)..cols.min(c + 2)] {\n                    around += cell;\n                }\n            }\n            // U zbir je ušlo i samo polje, a ono sebi nije sused.\n            around -= old[r][c];\n            let lives = around == 3 || around == 2 && old[r][c] == 1;\n            board[r][c] = i32::from(lives);\n        }\n    }\n}\n",
  "live_cells": "use std::collections::{HashMap, HashSet};\n\n/// Tabla se pročita u skup, a posle koraka se iz skupa ponovo upiše.\npub fn game_of_life(board: &mut Vec<Vec<i32>>) {\n    type Cell = (i32, i32);\n\n    /// Jedan korak na tabli bez ivica; koordinate smeju u minus.\n    fn step(alive: &HashSet<Cell>) -> HashSet<Cell> {\n        let mut around: HashMap<Cell, u8> = HashMap::new();\n        for &(r, c) in alive {\n            for y in r - 1..=r + 1 {\n                for x in c - 1..=c + 1 {\n                    if (y, x) != (r, c) {\n                        *around.entry((y, x)).or_insert(0) += 1;\n                    }\n                }\n            }\n        }\n        // Polje bez živog suseda nije ni u mapi, a ono ionako ne živi.\n        around\n            .into_iter()\n            .filter(|(cell, n)| *n == 3 || *n == 2 && alive.contains(cell))\n            .map(|(cell, _)| cell)\n            .collect()\n    }\n\n    let mut alive = HashSet::new();\n    for (r, row) in board.iter_mut().enumerate() {\n        for (c, cell) in row.iter_mut().enumerate() {\n            if *cell == 1 {\n                alive.insert((r as i32, c as i32));\n                *cell = 0;\n            }\n        }\n    }\n    for (r, c) in step(&alive) {\n        // Van table može nešto da se rodi, ali ova tabla tamo nema polja.\n        let (Ok(r), Ok(c)) = (usize::try_from(r), usize::try_from(c)) else {\n            continue;\n        };\n        if let Some(cell) = board.get_mut(r).and_then(|row| row.get_mut(c)) {\n            *cell = 1;\n        }\n    }\n}\n",
  "second_bit": "/// Prvi prolaz dopisuje novo stanje pored starog, drugi staro izbriše.\npub fn game_of_life(board: &mut Vec<Vec<i32>>) {\n    let (rows, cols) = (board.len(), board[0].len());\n    for r in 0..rows {\n        for c in 0..cols {\n            let mut around = 0;\n            for row in &board[r.saturating_sub(1)..rows.min(r + 2)] {\n                for &cell in &row[c.saturating_sub(1)..cols.min(c + 2)] {\n                    // Samo bit 0: obrađeni susedi već nose i novo stanje.\n                    around += cell & 1;\n                }\n            }\n            around -= board[r][c];\n            // Ovo polje još nije dirano, pa je u njemu samo 0 ili 1.\n            let lives = around == 3 || around == 2 && board[r][c] == 1;\n            board[r][c] |= i32::from(lives) << 1;\n        }\n    }\n    // Novo stanje silazi na mesto starog.\n    for cell in board.iter_mut().flatten() {\n        *cell >>= 1;\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "full_copy": 593.1,
    "second_bit": 448.3,
    "live_cells": 4156.3,
    "bit_rows": 132.6
   },
   {
    "n": 10,
    "full_copy": 2134.5,
    "second_bit": 1779.6,
    "live_cells": 16302.6,
    "bit_rows": 309.6
   },
   {
    "n": 25,
    "full_copy": 12364.9,
    "second_bit": 10782.9,
    "live_cells": 90457.4,
    "bit_rows": 1006.2
   }
  ],
  "glider": [
   {
    "n": 5,
    "full_copy": 486,
    "second_bit": 338.1,
    "live_cells": 2202.5,
    "bit_rows": 133.2
   },
   {
    "n": 10,
    "full_copy": 1785.2,
    "second_bit": 1542.5,
    "live_cells": 2283.2,
    "bit_rows": 310.6
   },
   {
    "n": 25,
    "full_copy": 9920.9,
    "second_bit": 8214.7,
    "live_cells": 2719.6,
    "bit_rows": 999.8
   },
   {
    "n": 1000,
    "full_copy": 16366086,
    "second_bit": 12592118,
    "live_cells": 561458.5,
    "bit_rows": null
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
     "Cellular automaton",
     "celularni-automat.html"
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
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Counting bits by position",
     "brojanje-bitova-po-mestu.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Matrix",
     "matrica.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "try_from",
     "try-from.html"
    ]
   ]
  ]
 ]
};
