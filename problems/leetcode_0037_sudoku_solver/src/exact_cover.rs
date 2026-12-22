//! Tačno pokrivanje (Algoritam X): izaberi upise koji ispunjavaju sva
//! pravila, svako tačno jednom.
//! Vreme O(9ᵐ), gde je m broj praznih polja; dodatna memorija O(m).

pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {
    /// Upis je broj: polje · 9 + cifra (od 0 do 8). Ispunjava 4 pravila:
    /// polje je popunjeno, a red, kolona i kvadrat su dobili tu cifru.
    fn rules(choice: usize) -> [usize; 4] {
        let (at, digit) = (choice / 9, choice % 9);
        let (row, col) = (at / 9, at % 9);
        let square = row / 3 * 3 + col / 3;
        [
            at,
            81 + row * 9 + digit,
            162 + col * 9 + digit,
            243 + square * 9 + digit,
        ]
    }

    /// Obrnuto: devet upisa od kojih tačno jedan ispunjava pravilo.
    fn choices(rule: usize) -> [usize; 9] {
        let (unit, digit) = (rule % 81 / 9, rule % 9);
        std::array::from_fn(|i| match rule / 81 {
            0 => rule * 9 + i, // polje: bilo koja cifra
            1 => (unit * 9 + i) * 9 + digit,
            2 => (i * 9 + unit) * 9 + digit,
            _ => {
                let first = unit / 3 * 27 + unit % 3 * 3;
                (first + i / 3 * 9 + i % 3) * 9 + digit
            }
        })
    }

    struct Cover {
        met: [bool; 324],   // da li je pravilo već ispunjeno
        left: [u8; 324],    // koliko upisa još može da ga ispuni
        blocked: [u8; 729], // koliko ispunjenih pravila smeta upisu
    }

    impl Cover {
        /// Bira upis, pa svi drugi upisi za ista pravila otpadaju.
        fn pick(&mut self, choice: usize) {
            for rule in rules(choice) {
                self.met[rule] = true;
                for other in choices(rule) {
                    self.blocked[other] += 1;
                    if self.blocked[other] == 1 {
                        for r in rules(other) {
                            self.left[r] -= 1;
                        }
                    }
                }
            }
        }

        /// Vraća sve što je `pick` promenio.
        fn undo(&mut self, choice: usize) {
            for rule in rules(choice) {
                self.met[rule] = false;
                for other in choices(rule) {
                    self.blocked[other] -= 1;
                    if self.blocked[other] == 0 {
                        for r in rules(other) {
                            self.left[r] += 1;
                        }
                    }
                }
            }
        }

        fn solve(&mut self, board: &mut [Vec<char>]) -> bool {
            // Pravilo koje može da se ispuni na najmanje načina.
            let tightest = (0..324)
                .filter(|&rule| !self.met[rule])
                .min_by_key(|&rule| self.left[rule]);
            let Some(rule) = tightest else {
                return true; // sva pravila su ispunjena
            };
            for choice in choices(rule) {
                if self.blocked[choice] == 0 {
                    self.pick(choice);
                    if self.solve(board) {
                        put(board, choice);
                        return true;
                    }
                    self.undo(choice);
                }
            }
            false
        }
    }

    fn put(board: &mut [Vec<char>], choice: usize) {
        let (at, digit) = (choice / 9, choice % 9);
        board[at / 9][at % 9] = char::from(b'1' + digit as u8);
    }

    let mut cover = Cover {
        met: [false; 324],
        left: [9; 324],
        blocked: [0; 729],
    };
    for at in 0..81 {
        // Zadate cifre su upisi koji su već izabrani.
        if let Some(digit) = board[at / 9][at % 9].to_digit(10) {
            cover.pick(at * 9 + digit as usize - 1);
        }
    }
    cover.solve(board);
}
