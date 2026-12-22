//! U istoj tabli: staro stanje je u bitu 0, a novo u bitu 1.

/// Prvi prolaz dopisuje novo stanje pored starog, drugi staro izbriše.
pub fn game_of_life(board: &mut Vec<Vec<i32>>) {
    let (rows, cols) = (board.len(), board[0].len());
    for r in 0..rows {
        for c in 0..cols {
            let mut around = 0;
            for row in &board[r.saturating_sub(1)..rows.min(r + 2)] {
                for &cell in &row[c.saturating_sub(1)..cols.min(c + 2)] {
                    // Samo bit 0: obrađeni susedi već nose i novo stanje.
                    around += cell & 1;
                }
            }
            around -= board[r][c];
            // Ovo polje još nije dirano, pa je u njemu samo 0 ili 1.
            let lives = around == 3 || around == 2 && board[r][c] == 1;
            board[r][c] |= i32::from(lives) << 1;
        }
    }
    // Novo stanje silazi na mesto starog.
    for cell in board.iter_mut().flatten() {
        *cell >>= 1;
    }
}
