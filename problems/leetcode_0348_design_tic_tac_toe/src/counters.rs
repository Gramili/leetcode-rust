//! Bez table: za svaku liniju jedan broj, +1 za prvog i -1 za drugog igrača.
//! Potez O(1); memorija O(n).

pub struct TicTacToe {
    // Zbir za svaki red i svaku kolonu.
    rows: Vec<i32>,
    cols: Vec<i32>,
    // Zbirovi dve dijagonale.
    main: i32,
    anti: i32,
}

impl TicTacToe {
    pub fn new(n: i32) -> Self {
        TicTacToe {
            rows: vec![0; n as usize],
            cols: vec![0; n as usize],
            main: 0,
            anti: 0,
        }
    }

    /// Vraća 0 dok nema pobednika, inače broj igrača koji je pobedio.
    pub fn make_a_move(&mut self, row: i32, col: i32, player: i32) -> i32 {
        let n = self.rows.len() as i32;
        // Igrači vuku na suprotne strane, pa je dovoljan jedan zbir.
        let step = if player == 1 { 1 } else { -1 };
        let (r, c) = (row as usize, col as usize);
        self.rows[r] += step;
        self.cols[c] += step;
        if row == col {
            self.main += step;
        }
        if row + col == n - 1 {
            self.anti += step;
        }
        // Zbir n·step postoji samo ako je na svih n polja isti igrač.
        let full = n * step;
        let lines = [self.rows[r], self.cols[c], self.main, self.anti];
        if lines.contains(&full) { player } else { 0 }
    }
}
