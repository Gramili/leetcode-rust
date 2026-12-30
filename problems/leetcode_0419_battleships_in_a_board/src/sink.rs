//! Prvo nađeno polje broda se broji, a ceo brod se odmah obriše sa table.
//! Vreme O(m · n), dodatna memorija O(1), ali tabla ostaje prazna.

pub fn count_battleships(mut board: Vec<Vec<char>>) -> i32 {
    let mut ships = 0;
    for r in 0..board.len() {
        for c in 0..board[0].len() {
            if board[r][c] != 'X' {
                continue;
            }
            ships += 1;
            // Tabla se čita odozgo i sleva, pa je ovo početak broda.
            // Ostatak je ili desno, ili dole.
            let right = &mut board[r][c..];
            for cell in right.iter_mut().take_while(|x| **x == 'X') {
                *cell = '.';
            }
            let below = &mut board[r + 1..];
            for row in below.iter_mut().take_while(|row| row[c] == 'X') {
                row[c] = '.';
            }
        }
    }
    ships
}
