// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_orders": "pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {\n    /// Da li se nijedne dve dame ne gledaju po dijagonali?\n    fn peaceful(queens: &[usize]) -> bool {\n        // Na dijagonali je razmak kolona jednak razmaku redova.\n        (0..queens.len()).all(|low| {\n            let gap = |top: usize| queens[low].abs_diff(queens[top]);\n            !(0..low).any(|top| gap(top) == low - top)\n        })\n    }\n\n    /// Redovi od `row` nadole dobijaju preostale kolone, na sve načine.\n    fn arrange(\n        queens: &mut [usize], // kolona dame u svakom redu\n        row: usize,\n        found: &mut Vec<Vec<String>>,\n    ) {\n        let n = queens.len();\n        if row == n {\n            // Raspored je potpun. Tek sada se proveravaju dijagonale.\n            if peaceful(queens) {\n                let empty = |count| \".\".repeat(count);\n                let line = |&col| empty(col) + \"Q\" + &empty(n - 1 - col);\n                found.push(queens.iter().map(line).collect());\n            }\n            return;\n        }\n        for other in row..n {\n            queens.swap(row, other); // ovaj red uzima kolonu\n            arrange(queens, row + 1, found);\n            queens.swap(row, other); // vrati kako je bilo\n        }\n    }\n\n    // Svaka kolona je u nizu tačno jednom, pa se dame nikad ne\n    // gledaju uspravno.\n    let mut queens: Vec<usize> = (0..n as usize).collect();\n    let mut found = Vec::new();\n    arrange(&mut queens, 0, &mut found);\n    found\n}\n",
  "bitmask": "pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {\n    /// Bit k znači: kolona k u redu koji je na potezu.\n    #[derive(Default)]\n    struct Taken {\n        cols: u32,\n        right: u32, // dijagonale koje se spuštaju udesno\n        left: u32,  // dijagonale koje se spuštaju ulevo\n    }\n\n    fn place(\n        lines: &[String],\n        taken: Taken,\n        queens: &mut Vec<usize>,\n        found: &mut Vec<Vec<String>>,\n    ) {\n        if queens.len() == lines.len() {\n            let line = |&col: &usize| lines[col].clone();\n            found.push(queens.iter().map(line).collect());\n            return;\n        }\n        let all = (1 << lines.len()) - 1;\n        let mut free = all & !(taken.cols | taken.right | taken.left);\n        while free != 0 {\n            let queen = free & free.wrapping_neg(); // najniža jedinica\n            free ^= queen;\n\n            // Red niže se dijagonale pomere za po jednu kolonu.\n            let next = Taken {\n                cols: taken.cols | queen,\n                right: (taken.right | queen) << 1,\n                left: (taken.left | queen) >> 1,\n            };\n            queens.push(queen.trailing_zeros() as usize);\n            place(lines, next, queens, found);\n            queens.pop(); // maske se ne vraćaju: svaki poziv ima svoje\n        }\n    }\n\n    let n = n as usize;\n    // Različitih redova table ima samo n, pa se naprave jednom.\n    let line = |col| \".\".repeat(col) + \"Q\" + &\".\".repeat(n - 1 - col);\n    let lines: Vec<String> = (0..n).map(line).collect();\n    let mut found = Vec::new();\n    let mut queens = Vec::with_capacity(n);\n    place(&lines, Taken::default(), &mut queens, &mut found);\n    found\n}\n",
  "marks": "pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {\n    struct Search {\n        n: usize,\n        queens: Vec<usize>, // kolona dame u svakom popunjenom redu\n        cols: Vec<bool>,\n        falling: Vec<bool>, // dijagonale \\ : row - col je stalno\n        rising: Vec<bool>,  // dijagonale / : row + col je stalno\n        found: Vec<Vec<String>>,\n    }\n\n    impl Search {\n        /// Upisuje ili briše tri oznake za polje.\n        fn mark(&mut self, row: usize, col: usize, taken: bool) {\n            self.cols[col] = taken;\n            // Razlika ume da bude negativna, zato se dodaje n.\n            self.falling[row + self.n - col] = taken;\n            self.rising[row + col] = taken;\n        }\n\n        fn place(&mut self, row: usize) {\n            let n = self.n;\n            if row == n {\n                let empty = |count| \".\".repeat(count);\n                let line = |&col| empty(col) + \"Q\" + &empty(n - 1 - col);\n                self.found.push(self.queens.iter().map(line).collect());\n                return;\n            }\n            for col in 0..n {\n                let falling = self.falling[row + n - col];\n                if self.cols[col] || falling || self.rising[row + col] {\n                    continue;\n                }\n                self.queens.push(col);\n                self.mark(row, col, true);\n                self.place(row + 1);\n                self.mark(row, col, false); // skloni damu i oznake\n                self.queens.pop();\n            }\n        }\n    }\n\n    let n = n as usize;\n    let mut search = Search {\n        n,\n        queens: Vec::with_capacity(n),\n        cols: vec![false; n],\n        falling: vec![false; 2 * n],\n        rising: vec![false; 2 * n],\n        found: Vec::new(),\n    };\n    search.place(0);\n    search.found\n}\n",
  "mirror": "pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {\n    /// Bit k znači: kolona k u redu koji je na potezu.\n    #[derive(Default)]\n    struct Taken {\n        cols: u32,\n        right: u32, // dijagonale koje se spuštaju udesno\n        left: u32,  // dijagonale koje se spuštaju ulevo\n    }\n\n    impl Taken {\n        fn free(&self, all: u32) -> u32 {\n            all & !(self.cols | self.right | self.left)\n        }\n\n        /// Šta je zauzeto u sledećem redu, kad u ovaj dođe dama.\n        fn with(&self, queen: u32) -> Taken {\n            Taken {\n                cols: self.cols | queen,\n                right: (self.right | queen) << 1,\n                left: (self.left | queen) >> 1,\n            }\n        }\n    }\n\n    /// Dama u tekućem redu ide samo na kolone iz `free`.\n    fn place(\n        lines: &[String],\n        taken: &Taken,\n        mut free: u32,\n        queens: &mut Vec<usize>,\n        found: &mut Vec<Vec<String>>,\n    ) {\n        let n = lines.len();\n        while free != 0 {\n            let queen = free & free.wrapping_neg(); // najniža jedinica\n            free ^= queen;\n            queens.push(queen.trailing_zeros() as usize);\n            if queens.len() == n {\n                // Nađena tabla, pa ista ta sa kolonama u obrnutom redu.\n                let line = |&col: &usize| lines[col].clone();\n                let mirrored = |&col: &usize| lines[n - 1 - col].clone();\n                found.push(queens.iter().map(line).collect());\n                found.push(queens.iter().map(mirrored).collect());\n            } else {\n                let next = taken.with(queen);\n                place(lines, &next, next.free((1 << n) - 1), queens, found);\n            }\n            queens.pop();\n        }\n    }\n\n    let n = n as usize;\n    if n == 1 {\n        return vec![vec![String::from(\"Q\")]]; // sama sebi je ogledalo\n    }\n    let line = |col| \".\".repeat(col) + \"Q\" + &\".\".repeat(n - 1 - col);\n    let lines: Vec<String> = (0..n).map(line).collect();\n    let (mut queens, mut found) = (Vec::with_capacity(n), Vec::new());\n\n    // Prva dama samo u levoj polovini; desnu daje ogledalo.\n    let half = (1 << (n / 2)) - 1;\n    let empty = Taken::default();\n    place(&lines, &empty, half, &mut queens, &mut found);\n\n    if n % 2 == 1 {\n        // Prva dama u sredini ostaje u sredini i u ogledalu. Zato se\n        // na pola deli izbor u drugom redu.\n        let next = empty.with(1 << (n / 2));\n        queens.push(n / 2);\n        place(&lines, &next, next.free(half), &mut queens, &mut found);\n    }\n    found\n}\n",
  "scan_board": "pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {\n    /// Da li polje gleda neka od dama iznad njega?\n    fn attacked(board: &[Vec<char>], row: usize, col: usize) -> bool {\n        (1..=row).any(|up| {\n            // Za `up` redova naviše: pravo gore i obe dijagonale.\n            let line = &board[row - up];\n            line[col] == 'Q'\n                // Levo od kolone 0 nema polja, pa se koristi checked_sub.\n                || col.checked_sub(up).is_some_and(|left| line[left] == 'Q')\n                // Desno od ivice nema polja, pa get vraća None.\n                || line.get(col + up) == Some(&'Q')\n        })\n    }\n\n    fn place(\n        board: &mut [Vec<char>],\n        row: usize, // prvi red bez dame\n        found: &mut Vec<Vec<String>>,\n    ) {\n        if row == board.len() {\n            // Svaki red ima damu: prepiši tablu u tekst.\n            let text = |line: &Vec<char>| line.iter().collect();\n            found.push(board.iter().map(text).collect());\n            return;\n        }\n        for col in 0..board.len() {\n            if attacked(board, row, col) {\n                continue;\n            }\n            board[row][col] = 'Q';\n            place(board, row + 1, found);\n            board[row][col] = '.'; // skloni damu\n        }\n    }\n\n    let n = n as usize;\n    let mut found = Vec::new();\n    place(&mut vec![vec!['.'; n]; n], 0, &mut found);\n    found\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 4,
    "all_orders": 1159.2,
    "scan_board": 877.7,
    "marks": 1131.5,
    "bitmask": 928.1,
    "mirror": 741.3
   },
   {
    "n": 5,
    "all_orders": 7320.6,
    "scan_board": 4043.7,
    "marks": 5992.4,
    "bitmask": 2762.1,
    "mirror": 2665.2
   },
   {
    "n": 6,
    "all_orders": 15933.4,
    "scan_board": 6544.2,
    "marks": 5271,
    "bitmask": 2477.8,
    "mirror": 2145.3
   },
   {
    "n": 7,
    "all_orders": 144385.4,
    "scan_board": 49966.8,
    "marks": 48783.9,
    "bitmask": 18506.1,
    "mirror": 15879.1
   },
   {
    "n": 8,
    "all_orders": 876081.2,
    "scan_board": 238422.1,
    "marks": 152344.8,
    "bitmask": 49335.4,
    "mirror": 40940.3
   },
   {
    "n": 9,
    "all_orders": 7196233,
    "scan_board": 1150665.8,
    "marks": 702092,
    "bitmask": 153459.7,
    "mirror": 114373.2
   },
   {
    "n": 10,
    "all_orders": null,
    "scan_board": 5509719,
    "marks": 2309503.5,
    "bitmask": 575115,
    "mirror": 380933.9
   },
   {
    "n": 11,
    "all_orders": null,
    "scan_board": 29826986,
    "marks": 10535671,
    "bitmask": 2619025,
    "mirror": 1814178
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
     "N-Queens",
     "n-dama.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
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
     "String",
     "string.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "repeat",
     "repeat.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
