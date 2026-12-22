// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "exact_cover": "pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {\n    /// Upis je broj: polje · 9 + cifra (od 0 do 8). Ispunjava 4 pravila:\n    /// polje je popunjeno, a red, kolona i kvadrat su dobili tu cifru.\n    fn rules(choice: usize) -> [usize; 4] {\n        let (at, digit) = (choice / 9, choice % 9);\n        let (row, col) = (at / 9, at % 9);\n        let square = row / 3 * 3 + col / 3;\n        [\n            at,\n            81 + row * 9 + digit,\n            162 + col * 9 + digit,\n            243 + square * 9 + digit,\n        ]\n    }\n\n    /// Obrnuto: devet upisa od kojih tačno jedan ispunjava pravilo.\n    fn choices(rule: usize) -> [usize; 9] {\n        let (unit, digit) = (rule % 81 / 9, rule % 9);\n        std::array::from_fn(|i| match rule / 81 {\n            0 => rule * 9 + i, // polje: bilo koja cifra\n            1 => (unit * 9 + i) * 9 + digit,\n            2 => (i * 9 + unit) * 9 + digit,\n            _ => {\n                let first = unit / 3 * 27 + unit % 3 * 3;\n                (first + i / 3 * 9 + i % 3) * 9 + digit\n            }\n        })\n    }\n\n    struct Cover {\n        met: [bool; 324],   // da li je pravilo već ispunjeno\n        left: [u8; 324],    // koliko upisa još može da ga ispuni\n        blocked: [u8; 729], // koliko ispunjenih pravila smeta upisu\n    }\n\n    impl Cover {\n        /// Bira upis, pa svi drugi upisi za ista pravila otpadaju.\n        fn pick(&mut self, choice: usize) {\n            for rule in rules(choice) {\n                self.met[rule] = true;\n                for other in choices(rule) {\n                    self.blocked[other] += 1;\n                    if self.blocked[other] == 1 {\n                        for r in rules(other) {\n                            self.left[r] -= 1;\n                        }\n                    }\n                }\n            }\n        }\n\n        /// Vraća sve što je `pick` promenio.\n        fn undo(&mut self, choice: usize) {\n            for rule in rules(choice) {\n                self.met[rule] = false;\n                for other in choices(rule) {\n                    self.blocked[other] -= 1;\n                    if self.blocked[other] == 0 {\n                        for r in rules(other) {\n                            self.left[r] += 1;\n                        }\n                    }\n                }\n            }\n        }\n\n        fn solve(&mut self, board: &mut [Vec<char>]) -> bool {\n            // Pravilo koje može da se ispuni na najmanje načina.\n            let tightest = (0..324)\n                .filter(|&rule| !self.met[rule])\n                .min_by_key(|&rule| self.left[rule]);\n            let Some(rule) = tightest else {\n                return true; // sva pravila su ispunjena\n            };\n            for choice in choices(rule) {\n                if self.blocked[choice] == 0 {\n                    self.pick(choice);\n                    if self.solve(board) {\n                        put(board, choice);\n                        return true;\n                    }\n                    self.undo(choice);\n                }\n            }\n            false\n        }\n    }\n\n    fn put(board: &mut [Vec<char>], choice: usize) {\n        let (at, digit) = (choice / 9, choice % 9);\n        board[at / 9][at % 9] = char::from(b'1' + digit as u8);\n    }\n\n    let mut cover = Cover {\n        met: [false; 324],\n        left: [9; 324],\n        blocked: [0; 729],\n    };\n    for at in 0..81 {\n        // Zadate cifre su upisi koji su već izabrani.\n        if let Some(digit) = board[at / 9][at % 9].to_digit(10) {\n            cover.pick(at * 9 + digit as usize - 1);\n        }\n    }\n    cover.solve(board);\n}\n",
  "fewest_first": "pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {\n    type Cell = (usize, usize); // red i kolona\n\n    /// Iskorišćene cifre. Bit d - 1 je 1 ako je cifra d već upisana.\n    #[derive(Default)]\n    struct Used {\n        rows: [u16; 9],\n        cols: [u16; 9],\n        boxes: [u16; 9],\n    }\n\n    impl Used {\n        /// Cifre koje još smeju na polje, kao maska.\n        fn free(&self, (row, col): Cell) -> u16 {\n            let used = self.rows[row] | self.cols[col];\n            !(used | self.boxes[row / 3 * 3 + col / 3]) & 0b1_1111_1111\n        }\n\n        /// Upisuje cifru, a drugi isti poziv je briše.\n        fn flip(&mut self, (row, col): Cell, bit: u16) {\n            self.rows[row] ^= bit;\n            self.cols[col] ^= bit;\n            self.boxes[row / 3 * 3 + col / 3] ^= bit;\n        }\n    }\n\n    /// Popunjava polja iz `empty`. Vraća da li je uspelo.\n    fn solve(\n        board: &mut [Vec<char>],\n        used: &mut Used,\n        empty: &mut [Cell], // polja koja još čekaju\n    ) -> bool {\n        // Najteže polje prvo: ono na koje sme najmanje cifara.\n        let count = |&i: &usize| used.free(empty[i]).count_ones();\n        let Some(i) = (0..empty.len()).min_by_key(count) else {\n            return true; // praznih više nema: tabla je rešena\n        };\n        empty.swap(0, i);\n        let (row, col) = empty[0];\n\n        let mut free = used.free((row, col));\n        while free != 0 {\n            // Najniža jedinica je najmanja cifra koja još nije probana.\n            let bit = free & free.wrapping_neg();\n            free ^= bit;\n\n            board[row][col] = char::from(b'1' + bit.trailing_zeros() as u8);\n            used.flip((row, col), bit);\n            if solve(board, used, &mut empty[1..]) {\n                return true;\n            }\n            used.flip((row, col), bit); // povuci cifru\n        }\n        false\n    }\n\n    let mut used = Used::default();\n    let mut empty = Vec::new();\n    for (row, line) in board.iter().enumerate() {\n        for (col, digit) in line.iter().enumerate() {\n            match digit.to_digit(10) {\n                Some(d) => used.flip((row, col), 1 << (d - 1)),\n                None => empty.push((row, col)),\n            }\n        }\n    }\n    solve(board, &mut used, &mut empty);\n}\n",
  "in_order": "pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {\n    /// Da li cifra sme na to polje: nema je u redu, koloni ni kvadratu.\n    fn fits(board: &[Vec<char>], at: usize, digit: char) -> bool {\n        let (row, col) = (at / 9, at % 9);\n        // Gornje levo polje kvadrata kome polje pripada.\n        let (top, left) = (row / 3 * 3, col / 3 * 3);\n        (0..9).all(|i| {\n            board[row][i] != digit\n                && board[i][col] != digit\n                && board[top + i / 3][left + i % 3] != digit\n        })\n    }\n\n    /// Popunjava sva prazna polja od mesta `from`. Vraća da li je uspelo.\n    fn solve(board: &mut [Vec<char>], from: usize) -> bool {\n        // Polja su numerisana od 0 do 80, red za redom.\n        let next = (from..81).find(|&at| board[at / 9][at % 9] == '.');\n        let Some(at) = next else {\n            return true; // praznih više nema: tabla je rešena\n        };\n        let (row, col) = (at / 9, at % 9);\n\n        for digit in '1'..='9' {\n            if fits(board, at, digit) {\n                board[row][col] = digit;\n                if solve(board, at + 1) {\n                    return true;\n                }\n                // Ostatak nije mogao da se popuni: povuci cifru.\n                board[row][col] = '.';\n            }\n        }\n        // Nijedna cifra ne valja, pa je greška na nekom ranijem polju.\n        false\n    }\n\n    solve(board, 0);\n}\n",
  "propagation": "pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {\n    const ALL: u16 = 0b1_1111_1111; // devet cifara, po jedan bit\n    type Used = [u16; 27]; // upisane cifre, za svaku celinu\n\n    /// Red, kolona i kvadrat polja, kao brojevi od 0 do 26.\n    fn units(at: usize) -> [usize; 3] {\n        let (row, col) = (at / 9, at % 9);\n        [row, 9 + col, 18 + row / 3 * 3 + col / 3]\n    }\n\n    /// Cifre koje još smeju na polje.\n    fn free(used: &Used, at: usize) -> u16 {\n        let [row, col, square] = units(at);\n        ALL & !(used[row] | used[col] | used[square])\n    }\n\n    /// Upisuje najmanju cifru iz maske `free`.\n    fn put(board: &mut [Vec<char>], used: &mut Used, at: usize, free: u16) {\n        let digit = free.trailing_zeros();\n        board[at / 9][at % 9] = char::from(b'1' + digit as u8);\n        for unit in units(at) {\n            used[unit] |= 1 << digit;\n        }\n    }\n\n    fn solve(\n        board: &mut [Vec<char>],\n        mut used: Used,\n        mut empty: Vec<usize>, // prazna polja, od 0 do 80\n    ) -> bool {\n        loop {\n            let before = empty.len();\n\n            // Prvo pravilo: na polje sme samo jedna cifra.\n            let mut stuck = false;\n            empty.retain(|&at| {\n                let free = free(&used, at);\n                stuck |= free == 0;\n                if free.count_ones() == 1 {\n                    put(board, &mut used, at, free);\n                }\n                free.count_ones() != 1\n            });\n\n            // U svakoj celini: cifre sa bar jednim i sa bar dva mesta.\n            let (mut once, mut twice) = ([0; 27], [0; 27]);\n            for &at in &empty {\n                let free = free(&used, at);\n                for unit in units(at) {\n                    twice[unit] |= once[unit] & free;\n                    once[unit] |= free;\n                }\n            }\n            // Polje bez cifre ili cifra bez mesta: pogrešan put.\n            if stuck || (0..27).any(|u| used[u] | once[u] != ALL) {\n                return false;\n            }\n\n            // Drugo pravilo: cifra u celini ima samo jedno mesto.\n            empty.retain(|&at| {\n                let single = units(at).map(|u| once[u] & !twice[u]);\n                let single = single[0] | single[1] | single[2];\n                let only = free(&used, at) & single;\n                if only != 0 {\n                    put(board, &mut used, at, only);\n                }\n                only == 0\n            });\n\n            // Nijedno pravilo više ne pomaže.\n            if empty.len() == before {\n                break;\n            }\n        }\n\n        // Pogađaj tamo gde je najmanje mogućnosti.\n        let count = |&&at: &&usize| free(&used, at).count_ones();\n        let Some(&at) = empty.iter().min_by_key(count) else {\n            return true; // praznih više nema: tabla je rešena\n        };\n        empty.retain(|&other| other != at);\n        let mut free = free(&used, at);\n        while free != 0 {\n            // Svaka pretpostavka radi sa svojom kopijom stanja.\n            let mut guess = used;\n            put(board, &mut guess, at, free);\n            if solve(board, guess, empty.clone()) {\n                return true;\n            }\n            free &= free - 1; // skloni najnižu jedinicu\n        }\n        false\n    }\n\n    let mut used = [0; 27];\n    let mut empty = Vec::new();\n    for at in 0..81 {\n        match board[at / 9][at % 9].to_digit(10) {\n            Some(digit) => {\n                for unit in units(at) {\n                    used[unit] |= 1 << (digit - 1);\n                }\n            }\n            None => empty.push(at),\n        }\n    }\n    solve(board, used, empty);\n}\n"
 },
 "bench": {
  "usual": [
   {
    "n": 10,
    "in_order": 968.5,
    "fewest_first": 897.4,
    "exact_cover": 14867.1,
    "propagation": 730.5
   },
   {
    "n": 20,
    "in_order": 2086.4,
    "fewest_first": 2052.4,
    "exact_cover": 20633.6,
    "propagation": 986.4
   },
   {
    "n": 30,
    "in_order": 3839.9,
    "fewest_first": 3770.7,
    "exact_cover": 27777,
    "propagation": 1326.4
   },
   {
    "n": 40,
    "in_order": 13341.4,
    "fewest_first": 5973.2,
    "exact_cover": 35622.6,
    "propagation": 1983.4
   },
   {
    "n": 50,
    "in_order": 379133.2,
    "fewest_first": 11553.8,
    "exact_cover": 45036.4,
    "propagation": 3846.1
   },
   {
    "n": 54,
    "in_order": 2353835.3,
    "fewest_first": 24974.7,
    "exact_cover": 51537.6,
    "propagation": 6742.3
   }
  ],
  "hard": [
   {
    "n": 58,
    "in_order": 7050886.3,
    "fewest_first": 224432.8,
    "exact_cover": 479928.9,
    "propagation": 107949
   },
   {
    "n": 60,
    "in_order": 78270882.4,
    "fewest_first": 1308965.9,
    "exact_cover": 1487401.7,
    "propagation": 420898.5
   },
   {
    "n": 64,
    "in_order": 4669411667.7,
    "fewest_first": 880204.8,
    "exact_cover": 203592,
    "propagation": 66115.1
   }
  ],
  "against": [
   {
    "n": 28,
    "in_order": 6574.7,
    "fewest_first": 4184.4,
    "exact_cover": 14706,
    "propagation": 1952.2
   },
   {
    "n": 35,
    "in_order": 9059,
    "fewest_first": 5626.4,
    "exact_cover": 16441.1,
    "propagation": 2634
   },
   {
    "n": 42,
    "in_order": 49691,
    "fewest_first": 32970.4,
    "exact_cover": 18646.1,
    "propagation": 3729.8
   },
   {
    "n": 49,
    "in_order": 1019773,
    "fewest_first": 117267.9,
    "exact_cover": 20746.2,
    "propagation": 4546.1
   },
   {
    "n": 55,
    "in_order": 1021274.5,
    "fewest_first": 219849.7,
    "exact_cover": 23161.9,
    "propagation": 5698.3
   },
   {
    "n": 64,
    "in_order": 6195846652,
    "fewest_first": 669943.3,
    "exact_cover": 27127.3,
    "propagation": 8476.7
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
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Algorithm X",
     "algoritam-x.html"
    ],
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Constraint propagation",
     "sirenje-ogranicenja.html"
    ],
    [
     "Minimum remaining values",
     "najmanje-mogucnosti-prvo.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
