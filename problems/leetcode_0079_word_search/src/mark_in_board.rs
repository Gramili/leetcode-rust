//! Pretraga u dubinu u kojoj se posećeno polje označi u samoj tabli.
//! Vreme O(m · n · 3ᵏ), dodatna memorija O(k) za rekurziju.

pub fn exist(mut board: Vec<Vec<char>>, word: String) -> bool {
    fn search(board: &mut [Vec<char>], (r, c): (usize, usize), rest: &[char]) -> bool {
        let [first, rest @ ..] = rest else {
            return true;
        };
        // get_mut daje polje na mestu, ili None ako je van table.
        let cell = board.get_mut(r).and_then(|row| row.get_mut(c));
        let Some(cell) = cell.filter(|cell| **cell == *first) else {
            return false;
        };

        // Tačka nije slovo, pa ovo polje do povlačenja ne odgovara ničemu.
        // Zato za posećena polja ne treba poseban uslov.
        *cell = '.';
        let found = [
            (r, c + 1),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r.wrapping_sub(1), c),
        ]
        .into_iter()
        .any(|next| search(board, next, rest));
        // Povlačenje: vrati slovo koje je tu stajalo.
        board[r][c] = *first;
        found
    }

    let letters: Vec<char> = word.chars().collect();
    let (rows, cols) = (board.len(), board[0].len());
    (0..rows)
        .flat_map(|r| (0..cols).map(move |c| (r, c)))
        .any(|start| search(&mut board, start, &letters))
}
