// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bitmask": "pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {\n    // Po jedan skup za svaki red, kolonu i kvadrat; na početku prazni.\n    let mut rows = [0u16; 9];\n    let mut cols = [0u16; 9];\n    let mut boxes = [0u16; 9];\n\n    for (row, line) in board.iter().enumerate() {\n        for (col, &digit) in line.iter().enumerate() {\n            if digit == '.' {\n                continue; // prazno polje ne može ništa da pokvari\n            }\n            // Cifra 1 je bit 0, cifra 9 je bit 8.\n            let bit = 1 << (digit as u32 - '1' as u32);\n            let square = row / 3 * 3 + col / 3;\n\n            // Unija tri skupa: cifre koje na ovom polju ne smeju.\n            if (rows[row] | cols[col] | boxes[square]) & bit != 0 {\n                return false;\n            }\n            rows[row] |= bit;\n            cols[col] |= bit;\n            boxes[square] |= bit;\n        }\n    }\n    true\n}\n",
  "by_definition": "pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {\n    /// Da li ista cifra stoji još negde u redu, koloni ili kvadratu.\n    fn repeats(board: &[Vec<char>], row: usize, col: usize) -> bool {\n        let digit = board[row][col];\n        // Gornje levo polje kvadrata kome polje pripada.\n        let (top, left) = (row / 3 * 3, col / 3 * 3);\n\n        (0..9).any(|i| {\n            // I-to polje kvadrata: tri puta po tri polja.\n            let (r, c) = (top + i / 3, left + i % 3);\n            // Polje se ne poredi samo sa sobom.\n            (i != col && board[row][i] == digit)\n                || (i != row && board[i][col] == digit)\n                || ((r, c) != (row, col) && board[r][c] == digit)\n        })\n    }\n\n    // Prazna polja se preskaču: tačka sme da se ponavlja.\n    !(0..81).any(|at| {\n        let (row, col) = (at / 9, at % 9);\n        board[row][col] != '.' && repeats(&board, row, col)\n    })\n}\n",
  "hash_set": "use std::collections::HashSet;\n\npub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {\n    /// Zapis o cifri. Vrsta čuva da se red 3 ne pomeša sa kolonom 3.\n    #[derive(PartialEq, Eq, Hash)]\n    enum Seen {\n        Row(usize, char),\n        Col(usize, char),\n        Square(usize, usize, char),\n    }\n\n    let mut seen = HashSet::new();\n    for (row, line) in board.iter().enumerate() {\n        for (col, &digit) in line.iter().enumerate() {\n            if digit == '.' {\n                continue; // prazno polje ne može ništa da pokvari\n            }\n            // insert vraća false ako je zapis već bio u skupu.\n            let fresh = seen.insert(Seen::Row(row, digit))\n                && seen.insert(Seen::Col(col, digit))\n                && seen.insert(Seen::Square(row / 3, col / 3, digit));\n            if !fresh {\n                return false;\n            }\n        }\n    }\n    true\n}\n",
  "seen_tables": "pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {\n    // Prvi broj bira red (kolonu, kvadrat), a drugi cifru.\n    let mut rows = [[false; 9]; 9];\n    let mut cols = [[false; 9]; 9];\n    let mut boxes = [[false; 9]; 9];\n\n    for (row, line) in board.iter().enumerate() {\n        for (col, &digit) in line.iter().enumerate() {\n            if digit == '.' {\n                continue; // prazno polje ne može ništa da pokvari\n            }\n            let d = digit as usize - '1' as usize; // '1'..='9' u 0..=8\n            let square = row / 3 * 3 + col / 3;\n            if rows[row][d] || cols[col][d] || boxes[square][d] {\n                return false;\n            }\n            rows[row][d] = true;\n            cols[col][d] = true;\n            boxes[square][d] = true;\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "valid": [
   {
    "n": 10,
    "by_definition": 729.1,
    "hash_set": 3794.8,
    "seen_tables": 275.2,
    "bitmask": 274.2
   },
   {
    "n": 20,
    "by_definition": 1155.6,
    "hash_set": 7182.5,
    "seen_tables": 361.1,
    "bitmask": 358.5
   },
   {
    "n": 30,
    "by_definition": 1559.6,
    "hash_set": 8358.6,
    "seen_tables": 456.2,
    "bitmask": 455.1
   },
   {
    "n": 40,
    "by_definition": 1873.9,
    "hash_set": 13843,
    "seen_tables": 529,
    "bitmask": 536.8
   },
   {
    "n": 60,
    "by_definition": 2246.2,
    "hash_set": 15925.2,
    "seen_tables": 468.2,
    "bitmask": 484.2
   },
   {
    "n": 80,
    "by_definition": 2584.5,
    "hash_set": 26822.4,
    "seen_tables": 390.4,
    "bitmask": 365.7
   }
  ],
  "broken": [
   {
    "n": 10,
    "by_definition": 343.3,
    "hash_set": 1919.8,
    "seen_tables": 213.9,
    "bitmask": 218.7
   },
   {
    "n": 20,
    "by_definition": 519.1,
    "hash_set": 3463.5,
    "seen_tables": 260.6,
    "bitmask": 268
   },
   {
    "n": 30,
    "by_definition": 621.2,
    "hash_set": 5148.6,
    "seen_tables": 310.5,
    "bitmask": 320.8
   },
   {
    "n": 40,
    "by_definition": 730.7,
    "hash_set": 6548,
    "seen_tables": 335.4,
    "bitmask": 348.6
   },
   {
    "n": 60,
    "by_definition": 709.7,
    "hash_set": 8415.6,
    "seen_tables": 285.9,
    "bitmask": 300.3
   },
   {
    "n": 80,
    "by_definition": 891.3,
    "hash_set": 11705.9,
    "seen_tables": 263.5,
    "bitmask": 253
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "enum",
     "enum.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ]
   ]
  ]
 ]
};
