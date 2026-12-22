//! Od svih O na ivici odjednom širi se talas, red po red udaljenosti.
//! Šta talas ne dotakne, opkoljeno je.
//! Vreme O(m · n), dodatna memorija O(m + n) za red, najčešće.

use std::collections::VecDeque;

pub fn solve(board: &mut Vec<Vec<char>>) {
    let (rows, cols) = (board.len(), board[0].len());
    // U red ulaze mesta, a polje se označi pri ulasku, ne pri izlasku.
    let mut queue = VecDeque::new();
    for (r, row) in board.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() {
            let edge = r == 0 || c == 0 || r == rows - 1 || c == cols - 1;
            if edge && *cell == 'O' {
                *cell = 'S';
                queue.push_back((r, c));
            }
        }
    }
    // Uzima se najstarije mesto: prvo svi susedi ivice, pa njihovi...
    while let Some((r, c)) = queue.pop_front() {
        let around = [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ];
        for (nr, nc) in around {
            // get ne pada van table: usize::MAX i rows daju None.
            if board.get(nr).and_then(|row| row.get(nc)) == Some(&'O') {
                board[nr][nc] = 'S';
                queue.push_back((nr, nc));
            }
        }
    }
    for row in board.iter_mut() {
        for cell in row.iter_mut() {
            *cell = if *cell == 'S' { 'O' } else { 'X' };
        }
    }
}
