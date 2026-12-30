//! Obiđi svaki brod celom dužinom i zapamti koja su polja već viđena.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn count_battleships(board: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (board.len(), board[0].len());
    let mut seen = vec![vec![false; cols]; rows];
    let mut stack = Vec::new();
    let mut ships = 0;
    for r in 0..rows {
        for c in 0..cols {
            if board[r][c] != 'X' || seen[r][c] {
                continue;
            }
            // Neviđeno polje broda pripada brodu koji još nije brojan.
            ships += 1;
            seen[r][c] = true;
            stack.push((r, c));
            while let Some((r, c)) = stack.pop() {
                for (y, x) in [
                    (r.wrapping_sub(1), c),
                    (r + 1, c),
                    (r, c.wrapping_sub(1)),
                    (r, c + 1),
                ] {
                    // Van table nema ničega; wrapping_sub ispod nule da
                    // ogroman broj, pa ga odbije ista provera.
                    let inside = y < rows && x < cols;
                    if inside && board[y][x] == 'X' && !seen[y][x] {
                        seen[y][x] = true;
                        stack.push((y, x));
                    }
                }
            }
        }
    }
    ships
}
