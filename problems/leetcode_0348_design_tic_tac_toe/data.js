// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counters": "pub struct TicTacToe {\n    // Zbir za svaki red i svaku kolonu.\n    rows: Vec<i32>,\n    cols: Vec<i32>,\n    // Zbirovi dve dijagonale.\n    main: i32,\n    anti: i32,\n}\n\nimpl TicTacToe {\n    pub fn new(n: i32) -> Self {\n        TicTacToe {\n            rows: vec![0; n as usize],\n            cols: vec![0; n as usize],\n            main: 0,\n            anti: 0,\n        }\n    }\n\n    /// Vraća 0 dok nema pobednika, inače broj igrača koji je pobedio.\n    pub fn make_a_move(&mut self, row: i32, col: i32, player: i32) -> i32 {\n        let n = self.rows.len() as i32;\n        // Igrači vuku na suprotne strane, pa je dovoljan jedan zbir.\n        let step = if player == 1 { 1 } else { -1 };\n        let (r, c) = (row as usize, col as usize);\n        self.rows[r] += step;\n        self.cols[c] += step;\n        if row == col {\n            self.main += step;\n        }\n        if row + col == n - 1 {\n            self.anti += step;\n        }\n        // Zbir n·step postoji samo ako je na svih n polja isti igrač.\n        let full = n * step;\n        let lines = [self.rows[r], self.cols[c], self.main, self.anti];\n        if lines.contains(&full) { player } else { 0 }\n    }\n}\n",
  "full_scan": "pub struct TicTacToe {\n    // 0 je prazno polje, inače broj igrača.\n    board: Vec<Vec<i32>>,\n}\n\nimpl TicTacToe {\n    pub fn new(n: i32) -> Self {\n        let n = n as usize;\n        TicTacToe {\n            board: vec![vec![0; n]; n],\n        }\n    }\n\n    /// Vraća 0 dok nema pobednika, inače broj igrača koji je pobedio.\n    pub fn make_a_move(&mut self, row: i32, col: i32, player: i32) -> i32 {\n        self.board[row as usize][col as usize] = player;\n        let board = &self.board;\n        let n = board.len();\n        // all staje na prvom polju koje nije njegovo.\n        let full_row = (0..n).any(|r| (0..n).all(|c| board[r][c] == player));\n        let full_col = (0..n).any(|c| (0..n).all(|r| board[r][c] == player));\n        let main = (0..n).all(|i| board[i][i] == player);\n        let anti = (0..n).all(|i| board[i][n - 1 - i] == player);\n        // Samo igrač koji je upravo igrao može da dobije novu punu liniju.\n        if full_row || full_col || main || anti {\n            player\n        } else {\n            0\n        }\n    }\n}\n",
  "last_lines": "pub struct TicTacToe {\n    // 0 je prazno polje, inače broj igrača.\n    board: Vec<Vec<i32>>,\n}\n\nimpl TicTacToe {\n    pub fn new(n: i32) -> Self {\n        let n = n as usize;\n        TicTacToe {\n            board: vec![vec![0; n]; n],\n        }\n    }\n\n    /// Vraća 0 dok nema pobednika, inače broj igrača koji je pobedio.\n    pub fn make_a_move(&mut self, row: i32, col: i32, player: i32) -> i32 {\n        let (row, col) = (row as usize, col as usize);\n        self.board[row][col] = player;\n        let board = &self.board;\n        let n = board.len();\n        // Ostale linije ovaj potez nije ni dodirnuo.\n        let full_row = (0..n).all(|c| board[row][c] == player);\n        let full_col = (0..n).all(|r| board[r][col] == player);\n        // Dijagonala se gleda samo ako je potez na njoj.\n        let main = row == col && (0..n).all(|i| board[i][i] == player);\n        let anti = row + col == n - 1 && (0..n).all(|i| board[i][n - 1 - i] == player);\n        if full_row || full_col || main || anti {\n            player\n        } else {\n            0\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "full_scan": 50.96,
    "last_lines": 47.16,
    "counters": 21.51
   },
   {
    "n": 10,
    "full_scan": 85.4,
    "last_lines": 26.15,
    "counters": 9.22
   },
   {
    "n": 30,
    "full_scan": 147.82,
    "last_lines": 19.93,
    "counters": 7.93
   },
   {
    "n": 100,
    "full_scan": 434.31,
    "last_lines": 18.04,
    "counters": 7.67
   }
  ],
  "blocks": [
   {
    "n": 3,
    "full_scan": 43.15,
    "last_lines": 34.86,
    "counters": 21.03
   },
   {
    "n": 10,
    "full_scan": 82.88,
    "last_lines": 18.3,
    "counters": 8.12
   },
   {
    "n": 30,
    "full_scan": 459.99,
    "last_lines": 37.47,
    "counters": 7.83
   },
   {
    "n": 100,
    "full_scan": 4226.79,
    "last_lines": 80.56,
    "counters": 7.57
   }
  ],
  "short": [
   {
    "n": 3,
    "full_scan": 51.11,
    "last_lines": 48.73,
    "counters": 24.41
   },
   {
    "n": 10,
    "full_scan": 68.44,
    "last_lines": 29.72,
    "counters": 13.42
   },
   {
    "n": 30,
    "full_scan": 135.04,
    "last_lines": 27.75,
    "counters": 10.79
   },
   {
    "n": 100,
    "full_scan": 348.58,
    "last_lines": 41.02,
    "counters": 12.13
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
     "Counting",
     "prebrojavanje.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ]
   ]
  ]
 ]
};
