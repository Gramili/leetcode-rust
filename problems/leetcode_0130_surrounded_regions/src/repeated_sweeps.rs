//! Bez steka i reda: tabla se prelazi napred i nazad, i O pored
//! sigurnog polja postaje sigurno, dok god se nešto menja.
//! Vreme O(m² · n²) u najgorem slučaju, dodatna memorija O(1).

pub fn solve(board: &mut Vec<Vec<char>>) {
    // Da li polje ima sigurnog suseda. Van table se računa kao sigurno,
    // pa O na ivici ne traži poseban slučaj.
    fn beside_safe(board: &[Vec<char>], r: usize, c: usize) -> bool {
        let around = [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ];
        around.iter().any(|&(nr, nc)| {
            board
                .get(nr)
                .and_then(|row| row.get(nc))
                .is_none_or(|&v| v == 'S')
        })
    }

    let (rows, cols) = (board.len(), board[0].len());
    let mut changed = true;
    while changed {
        changed = false;
        // Prolaz napred širi oznaku nadole i udesno, a prolaz nazad
        // nagore i ulevo. Put koji krivuda traži mnogo prolaza.
        for back in [false, true] {
            for i in 0..rows {
                let r = if back { rows - 1 - i } else { i };
                for j in 0..cols {
                    let c = if back { cols - 1 - j } else { j };
                    if board[r][c] == 'O' && beside_safe(board, r, c) {
                        board[r][c] = 'S';
                        changed = true;
                    }
                }
            }
        }
    }
    for row in board.iter_mut() {
        for cell in row.iter_mut() {
            *cell = if *cell == 'S' { 'O' } else { 'X' };
        }
    }
}
