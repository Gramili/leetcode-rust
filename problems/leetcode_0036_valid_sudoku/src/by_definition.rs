//! Po definiciji: svaku cifru uporedi sa njenim redom, kolonom i kvadratom.
//! Vreme O(1), dodatna memorija O(1), jer je tabla uvek 9 × 9.

pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {
    /// Da li ista cifra stoji još negde u redu, koloni ili kvadratu.
    fn repeats(board: &[Vec<char>], row: usize, col: usize) -> bool {
        let digit = board[row][col];
        // Gornje levo polje kvadrata kome polje pripada.
        let (top, left) = (row / 3 * 3, col / 3 * 3);

        (0..9).any(|i| {
            // I-to polje kvadrata: tri puta po tri polja.
            let (r, c) = (top + i / 3, left + i % 3);
            // Polje se ne poredi samo sa sobom.
            (i != col && board[row][i] == digit)
                || (i != row && board[i][col] == digit)
                || ((r, c) != (row, col) && board[r][c] == digit)
        })
    }

    // Prazna polja se preskaču: tačka sme da se ponavlja.
    !(0..81).any(|at| {
        let (row, col) = (at / 9, at % 9);
        board[row][col] != '.' && repeats(&board, row, col)
    })
}
