//! Broji se samo početak broda: polje X koje nema X ni iznad ni levo.
//! Vreme O(m · n), dodatna memorija O(1), tabla se ne menja.

use std::iter::repeat;

pub fn count_battleships(board: Vec<Vec<char>>) -> i32 {
    // Koliko brodova počinje u redu `row`, ako je iznad njega red `above`.
    fn starts<'a>(row: &[char], above: impl Iterator<Item = &'a char>) -> i32 {
        // Levo od prvog polja nema ničega.
        let mut left = '.';
        let mut count = 0;
        for (&cell, &up) in row.iter().zip(above) {
            // Sva tri uslova se izračunaju, bez grananja, pa prevodilac
            // može da obradi više polja jednom naredbom.
            let start = (cell == 'X') & (left != 'X') & (up != 'X');
            count += i32::from(start);
            left = cell;
        }
        count
    }

    // Iznad prvog reda je zamišljeno prazno, koliko god da je širok.
    let mut ships = starts(&board[0], repeat(&'.'));
    for pair in board.windows(2) {
        ships += starts(&pair[1], pair[0].iter());
    }
    ships
}
