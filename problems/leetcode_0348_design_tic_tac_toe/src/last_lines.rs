//! Tabla, a proveravaju se samo linije kroz poslednje polje.
//! Potez O(n); memorija O(n²).

pub struct TicTacToe {
    // 0 je prazno polje, inače broj igrača.
    board: Vec<Vec<i32>>,
}

impl TicTacToe {
    pub fn new(n: i32) -> Self {
        let n = n as usize;
        TicTacToe {
            board: vec![vec![0; n]; n],
        }
    }

    /// Vraća 0 dok nema pobednika, inače broj igrača koji je pobedio.
    pub fn make_a_move(&mut self, row: i32, col: i32, player: i32) -> i32 {
        let (row, col) = (row as usize, col as usize);
        self.board[row][col] = player;
        let board = &self.board;
        let n = board.len();
        // Ostale linije ovaj potez nije ni dodirnuo.
        let full_row = (0..n).all(|c| board[row][c] == player);
        let full_col = (0..n).all(|r| board[r][col] == player);
        // Dijagonala se gleda samo ako je potez na njoj.
        let main = row == col && (0..n).all(|i| board[i][i] == player);
        let anti = row + col == n - 1 && (0..n).all(|i| board[i][n - 1 - i] == player);
        if full_row || full_col || main || anti {
            player
        } else {
            0
        }
    }
}
