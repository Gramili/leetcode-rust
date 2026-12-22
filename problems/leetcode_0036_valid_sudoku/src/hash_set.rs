//! Jedan skup zapisa „cifra u redu“, „cifra u koloni“, „cifra u kvadratu“.
//! Vreme O(1), dodatna memorija O(1), jer je tabla uvek 9 × 9.

use std::collections::HashSet;

pub fn is_valid_sudoku(board: Vec<Vec<char>>) -> bool {
    /// Zapis o cifri. Vrsta čuva da se red 3 ne pomeša sa kolonom 3.
    #[derive(PartialEq, Eq, Hash)]
    enum Seen {
        Row(usize, char),
        Col(usize, char),
        Square(usize, usize, char),
    }

    let mut seen = HashSet::new();
    for (row, line) in board.iter().enumerate() {
        for (col, &digit) in line.iter().enumerate() {
            if digit == '.' {
                continue; // prazno polje ne može ništa da pokvari
            }
            // insert vraća false ako je zapis već bio u skupu.
            let fresh = seen.insert(Seen::Row(row, digit))
                && seen.insert(Seen::Col(col, digit))
                && seen.insert(Seen::Square(row / 3, col / 3, digit));
            if !fresh {
                return false;
            }
        }
    }
    true
}
