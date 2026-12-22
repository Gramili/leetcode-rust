//! Kopija cele table: čita se staro stanje, a upisuje se novo.

/// Susedi se broje u kopiji, pa upisane promene nikome ne smetaju.
pub fn game_of_life(board: &mut Vec<Vec<i32>>) {
    let old = board.clone();
    let (rows, cols) = (board.len(), board[0].len());
    for r in 0..rows {
        for c in 0..cols {
            // Kvadrat 3 × 3 oko polja, odsečen na ivici table.
            let mut around = 0;
            for row in &old[r.saturating_sub(1)..rows.min(r + 2)] {
                for &cell in &row[c.saturating_sub(1)..cols.min(c + 2)] {
                    around += cell;
                }
            }
            // U zbir je ušlo i samo polje, a ono sebi nije sused.
            around -= old[r][c];
            let lives = around == 3 || around == 2 && old[r][c] == 1;
            board[r][c] = i32::from(lives);
        }
    }
}
