//! Brod od k polja ima k − 1 dodira između susednih polja. Zato je broj
//! brodova jednak broju polja manje broj dodira.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn count_battleships(board: Vec<Vec<char>>) -> i32 {
    let mut ships = 0;
    for (r, row) in board.iter().enumerate() {
        // Polja u ovom redu.
        ships += row.iter().filter(|&&cell| cell == 'X').count();
        // Dodiri levo-desno: dva uzastopna X u istom redu.
        ships -= row.windows(2).filter(|pair| pair == &['X', 'X']).count();
        if r > 0 {
            // Dodiri gore-dole: X u istoj koloni gornjeg reda.
            let pairs = row.iter().zip(&board[r - 1]);
            ships -= pairs.filter(|&pair| pair == (&'X', &'X')).count();
        }
    }
    ships as i32
}
