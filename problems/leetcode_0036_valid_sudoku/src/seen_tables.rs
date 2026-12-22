//! Tri tabele 9 × 9: da li je cifra već viđena u redu, koloni i kvadratu.
//! Vreme O(1), dodatna memorija O(1), jer je tabla uvek 9 × 9.

pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {
    // Prvi broj bira red (kolonu, kvadrat), a drugi cifru.
    let mut rows = [[false; 9]; 9];
    let mut cols = [[false; 9]; 9];
    let mut boxes = [[false; 9]; 9];

    for (row, line) in board.iter().enumerate() {
        for (col, &digit) in line.iter().enumerate() {
            if digit == '.' {
                continue; // prazno polje ne može ništa da pokvari
            }
            let d = digit as usize - '1' as usize; // '1'..='9' u 0..=8
            let square = row / 3 * 3 + col / 3;
            if rows[row][d] || cols[col][d] || boxes[square][d] {
                return false;
            }
            rows[row][d] = true;
            cols[col][d] = true;
            boxes[square][d] = true;
        }
    }
    true
}
