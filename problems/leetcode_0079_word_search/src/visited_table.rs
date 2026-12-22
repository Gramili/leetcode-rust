//! Pretraga u dubinu sa posebnom tabelom posećenih polja.
//! Vreme O(m · n · 3ᵏ), dodatna memorija O(m · n), gde je k dužina reči.

pub fn exist(board: Vec<Vec<char>>, word: String) -> bool {
    /// Da li od polja (r, c) može da se pročita ceo ostatak reči `rest`.
    fn search(
        board: &[Vec<char>],
        visited: &mut [Vec<bool>],
        (r, c): (usize, usize),
        rest: &[char],
    ) -> bool {
        // Nema više slova: cela reč je pročitana.
        let [first, rest @ ..] = rest else {
            return true;
        };
        // Van table, pogrešno slovo ili već iskorišćeno polje. Indeks levo
        // od nule je ogroman broj, pa get za njega vraća None.
        let letter = board.get(r).and_then(|row| row.get(c));
        if letter != Some(first) || visited[r][c] {
            return false;
        }

        visited[r][c] = true;
        // Sledeće slovo mora da bude na jednom od četiri susedna polja.
        let found = [
            (r, c + 1),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r.wrapping_sub(1), c),
        ]
        .into_iter()
        .any(|next| search(board, visited, next, rest));
        // Povlačenje: drugi put sme ponovo da iskoristi ovo polje.
        visited[r][c] = false;
        found
    }

    let letters: Vec<char> = word.chars().collect();
    let (rows, cols) = (board.len(), board[0].len());
    let mut visited = vec![vec![false; cols]; rows];

    // Reč može da počne na bilo kom polju.
    (0..rows)
        .flat_map(|r| (0..cols).map(move |c| (r, c)))
        .any(|start| search(&board, &mut visited, start, &letters))
}
