//! Svaka reč se traži posebno, od svakog polja, kao u zadatku 79.

pub fn find_words(mut board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {
    fn read(board: &mut [Vec<char>], (r, c): (usize, usize), rest: &[char]) -> bool {
        // Nema više slova: cela reč je pročitana.
        let [first, rest @ ..] = rest else {
            return true;
        };
        // Van table, pogrešno slovo, ili tačka na polju koje je već na putu.
        let cell = board.get_mut(r).and_then(|row| row.get_mut(c));
        let Some(cell) = cell.filter(|cell| **cell == *first) else {
            return false;
        };

        *cell = '.';
        let found = [
            (r, c + 1),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r.wrapping_sub(1), c),
        ]
        .into_iter()
        .any(|next| read(board, next, rest));
        // Povlačenje: polje opet sme da se upotrebi.
        board[r][c] = *first;
        found
    }

    let (rows, cols) = (board.len(), board[0].len());
    words
        .into_iter()
        .filter(|word| {
            let letters: Vec<char> = word.chars().collect();
            // Za svaku reč ponovo cela tabla, od prvog polja.
            (0..rows)
                .flat_map(|r| (0..cols).map(move |c| (r, c)))
                .any(|start| read(&mut board, start, &letters))
        })
        .collect()
}
