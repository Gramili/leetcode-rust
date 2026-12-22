//! Redom, polje po polje, uz proveru čitanjem table.
//! Vreme O(9ᵐ), gde je m broj praznih polja; dodatna memorija O(m).

pub fn solve_sudoku(board: &mut Vec<Vec<char>>) {
    /// Da li cifra sme na to polje: nema je u redu, koloni ni kvadratu.
    fn fits(board: &[Vec<char>], at: usize, digit: char) -> bool {
        let (row, col) = (at / 9, at % 9);
        // Gornje levo polje kvadrata kome polje pripada.
        let (top, left) = (row / 3 * 3, col / 3 * 3);
        (0..9).all(|i| {
            board[row][i] != digit
                && board[i][col] != digit
                && board[top + i / 3][left + i % 3] != digit
        })
    }

    /// Popunjava sva prazna polja od mesta `from`. Vraća da li je uspelo.
    fn solve(board: &mut [Vec<char>], from: usize) -> bool {
        // Polja su numerisana od 0 do 80, red za redom.
        let next = (from..81).find(|&at| board[at / 9][at % 9] == '.');
        let Some(at) = next else {
            return true; // praznih više nema: tabla je rešena
        };
        let (row, col) = (at / 9, at % 9);

        for digit in '1'..='9' {
            if fits(board, at, digit) {
                board[row][col] = digit;
                if solve(board, at + 1) {
                    return true;
                }
                // Ostatak nije mogao da se popuni: povuci cifru.
                board[row][col] = '.';
            }
        }
        // Nijedna cifra ne valja, pa je greška na nekom ranijem polju.
        false
    }

    solve(board, 0);
}
