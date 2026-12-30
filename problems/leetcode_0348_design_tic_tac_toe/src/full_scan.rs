//! Tabla, i posle svakog poteza provera svih linija na njoj.
//! Potez O(n²); memorija O(n²).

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
        self.board[row as usize][col as usize] = player;
        let board = &self.board;
        let n = board.len();
        // all staje na prvom polju koje nije njegovo.
        let full_row = (0..n).any(|r| (0..n).all(|c| board[r][c] == player));
        let full_col = (0..n).any(|c| (0..n).all(|r| board[r][c] == player));
        let main = (0..n).all(|i| board[i][i] == player);
        let anti = (0..n).all(|i| board[i][n - 1 - i] == player);
        // Samo igrač koji je upravo igrao može da dobije novu punu liniju.
        if full_row || full_col || main || anti {
            player
        } else {
            0
        }
    }
}
