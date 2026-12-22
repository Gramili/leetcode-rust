//! Dama po dama na pravoj tabli; pre svakog postavljanja se gledaju polja.
//! Vreme O(n² · n!), dodatna memorija O(n²) bez rezultata.

pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {
    /// Da li polje gleda neka od dama iznad njega?
    fn attacked(board: &[Vec<char>], row: usize, col: usize) -> bool {
        (1..=row).any(|up| {
            // Za `up` redova naviše: pravo gore i obe dijagonale.
            let line = &board[row - up];
            line[col] == 'Q'
                // Levo od kolone 0 nema polja, pa se koristi checked_sub.
                || col.checked_sub(up).is_some_and(|left| line[left] == 'Q')
                // Desno od ivice nema polja, pa get vraća None.
                || line.get(col + up) == Some(&'Q')
        })
    }

    fn place(
        board: &mut [Vec<char>],
        row: usize, // prvi red bez dame
        found: &mut Vec<Vec<String>>,
    ) {
        if row == board.len() {
            // Svaki red ima damu: prepiši tablu u tekst.
            let text = |line: &Vec<char>| line.iter().collect();
            found.push(board.iter().map(text).collect());
            return;
        }
        for col in 0..board.len() {
            if attacked(board, row, col) {
                continue;
            }
            board[row][col] = 'Q';
            place(board, row + 1, found);
            board[row][col] = '.'; // skloni damu
        }
    }

    let n = n as usize;
    let mut found = Vec::new();
    place(&mut vec![vec!['.'; n]; n], 0, &mut found);
    found
}
