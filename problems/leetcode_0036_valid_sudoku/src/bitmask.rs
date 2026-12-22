//! Bitmaske: skup viđenih cifara je jedan broj, a svaka cifra jedan bit.
//! Vreme O(1), dodatna memorija O(1), jer je tabla uvek 9 × 9.

pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {
    // Po jedan skup za svaki red, kolonu i kvadrat; na početku prazni.
    let mut rows = [0u16; 9];
    let mut cols = [0u16; 9];
    let mut boxes = [0u16; 9];

    for (row, line) in board.iter().enumerate() {
        for (col, &digit) in line.iter().enumerate() {
            if digit == '.' {
                continue; // prazno polje ne može ništa da pokvari
            }
            // Cifra 1 je bit 0, cifra 9 je bit 8.
            let bit = 1 << (digit as u32 - '1' as u32);
            let square = row / 3 * 3 + col / 3;

            // Unija tri skupa: cifre koje na ovom polju ne smeju.
            if (rows[row] | cols[col] | boxes[square]) & bit != 0 {
                return false;
            }
            rows[row] |= bit;
            cols[col] |= bit;
            boxes[square] |= bit;
        }
    }
    true
}
