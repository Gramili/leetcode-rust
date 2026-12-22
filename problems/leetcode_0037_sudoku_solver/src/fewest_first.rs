//! Polje sa najmanje mogućnosti prvo; skupovi cifara su bitmaske.
//! Vreme O(9ᵐ), gde je m broj praznih polja; dodatna memorija O(m).

pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {
    type Cell = (usize, usize); // red i kolona

    /// Iskorišćene cifre. Bit d - 1 je 1 ako je cifra d već upisana.
    #[derive(Default)]
    struct Used {
        rows: [u16; 9],
        cols: [u16; 9],
        boxes: [u16; 9],
    }

    impl Used {
        /// Cifre koje još smeju na polje, kao maska.
        fn free(&self, (row, col): Cell) -> u16 {
            let used = self.rows[row] | self.cols[col];
            !(used | self.boxes[row / 3 * 3 + col / 3]) & 0b1_1111_1111
        }

        /// Upisuje cifru, a drugi isti poziv je briše.
        fn flip(&mut self, (row, col): Cell, bit: u16) {
            self.rows[row] ^= bit;
            self.cols[col] ^= bit;
            self.boxes[row / 3 * 3 + col / 3] ^= bit;
        }
    }

    /// Popunjava polja iz `empty`. Vraća da li je uspelo.
    fn solve(
        board: &mut [Vec<char>],
        used: &mut Used,
        empty: &mut [Cell], // polja koja još čekaju
    ) -> bool {
        // Najteže polje prvo: ono na koje sme najmanje cifara.
        let count = |&i: &usize| used.free(empty[i]).count_ones();
        let Some(i) = (0..empty.len()).min_by_key(count) else {
            return true; // praznih više nema: tabla je rešena
        };
        empty.swap(0, i);
        let (row, col) = empty[0];

        let mut free = used.free((row, col));
        while free != 0 {
            // Najniža jedinica je najmanja cifra koja još nije probana.
            let bit = free & free.wrapping_neg();
            free ^= bit;

            board[row][col] = char::from(b'1' + bit.trailing_zeros() as u8);
            used.flip((row, col), bit);
            if solve(board, used, &mut empty[1..]) {
                return true;
            }
            used.flip((row, col), bit); // povuci cifru
        }
        false
    }

    let mut used = Used::default();
    let mut empty = Vec::new();
    for (row, line) in board.iter().enumerate() {
        for (col, digit) in line.iter().enumerate() {
            match digit.to_digit(10) {
                Some(d) => used.flip((row, col), 1 << (d - 1)),
                None => empty.push((row, col)),
            }
        }
    }
    solve(board, &mut used, &mut empty);
}
