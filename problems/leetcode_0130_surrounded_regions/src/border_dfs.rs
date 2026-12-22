//! Od svakog O na ivici idi u dubinu, sa sopstvenim stekom, i označi sve
//! do čega se stigne. Neoznačena O su opkoljena.
//! Vreme O(m · n), dodatna memorija O(m · n) za stek.

pub fn solve(board: &mut Vec<Vec<char>>) {
    // Polje koje je O postaje S (sigurno) i čeka na steku da se
    // pogledaju njegovi susedi. Polje se označi pre nego što uđe na
    // stek, pa nijedno ne uđe dvaput.
    type Stack = Vec<(u16, u16)>;
    fn put(board: &mut [Vec<char>], stack: &mut Stack, r: usize, c: usize) {
        if board[r][c] == 'O' {
            board[r][c] = 'S';
            stack.push((r as u16, c as u16));
        }
    }

    let (rows, cols) = (board.len(), board[0].len());
    // Mesto staje u dva u16, jer tabla ima najviše 200 redova. Upola
    // manji stek je i osetno brži kad je cela tabla jedna oblast.
    let mut stack = Vec::new();
    // Četiri ivice. Uglovi se pogledaju dvaput, ali drugi put već su S.
    for r in 0..rows {
        put(board, &mut stack, r, 0);
        put(board, &mut stack, r, cols - 1);
    }
    for c in 0..cols {
        put(board, &mut stack, 0, c);
        put(board, &mut stack, rows - 1, c);
    }
    // Uvek se nastavlja od poslednjeg dodatog polja: to je dubina.
    while let Some((r, c)) = stack.pop() {
        let (r, c) = (r as usize, c as usize);
        // Četiri suseda, svaki samo ako postoji.
        if r > 0 {
            put(board, &mut stack, r - 1, c);
        }
        if r + 1 < rows {
            put(board, &mut stack, r + 1, c);
        }
        if c > 0 {
            put(board, &mut stack, r, c - 1);
        }
        if c + 1 < cols {
            put(board, &mut stack, r, c + 1);
        }
    }
    // S se vraća u O, a svako preostalo O je opkoljeno i postaje X.
    for row in board.iter_mut() {
        for cell in row.iter_mut() {
            *cell = if *cell == 'S' { 'O' } else { 'X' };
        }
    }
}
