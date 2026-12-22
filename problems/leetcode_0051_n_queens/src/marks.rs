//! Zauzete kolone i dijagonale se pamte, pa je provera polja tri čitanja.
//! Vreme O(n · n!), dodatna memorija O(n) bez rezultata.

pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {
    struct Search {
        n: usize,
        queens: Vec<usize>, // kolona dame u svakom popunjenom redu
        cols: Vec<bool>,
        falling: Vec<bool>, // dijagonale \ : row - col je stalno
        rising: Vec<bool>,  // dijagonale / : row + col je stalno
        found: Vec<Vec<String>>,
    }

    impl Search {
        /// Upisuje ili briše tri oznake za polje.
        fn mark(&mut self, row: usize, col: usize, taken: bool) {
            self.cols[col] = taken;
            // Razlika ume da bude negativna, zato se dodaje n.
            self.falling[row + self.n - col] = taken;
            self.rising[row + col] = taken;
        }

        fn place(&mut self, row: usize) {
            let n = self.n;
            if row == n {
                let empty = |count| ".".repeat(count);
                let line = |&col| empty(col) + "Q" + &empty(n - 1 - col);
                self.found.push(self.queens.iter().map(line).collect());
                return;
            }
            for col in 0..n {
                let falling = self.falling[row + n - col];
                if self.cols[col] || falling || self.rising[row + col] {
                    continue;
                }
                self.queens.push(col);
                self.mark(row, col, true);
                self.place(row + 1);
                self.mark(row, col, false); // skloni damu i oznake
                self.queens.pop();
            }
        }
    }

    let n = n as usize;
    let mut search = Search {
        n,
        queens: Vec::with_capacity(n),
        cols: vec![false; n],
        falling: vec![false; 2 * n],
        rising: vec![false; 2 * n],
        found: Vec::new(),
    };
    search.place(0);
    search.found
}
