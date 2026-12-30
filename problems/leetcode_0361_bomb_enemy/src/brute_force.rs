//! Gruba sila: iz svakog praznog polja u četiri smera, do zida ili ivice.
//! Vreme O(m · n · (m + n)), memorija O(1).

pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {
    /// Broji `E` dok ne naiđe na zid ili dok polja ne nestane.
    fn look(cells: impl Iterator<Item = char>) -> i32 {
        cells
            .take_while(|&cell| cell != 'W')
            .map(|cell| i32::from(cell == 'E'))
            .sum()
    }

    let (rows, cols) = (grid.len(), grid[0].len());
    let mut best = 0;
    for r in 0..rows {
        for c in 0..cols {
            // na zid i na slovo E ništa ne sme da se stavi
            if grid[r][c] != '0' {
                continue;
            }
            // levo i gore se ide unazad, od polja ka ivici
            let left = look((0..c).rev().map(|i| grid[r][i]));
            let right = look((c + 1..cols).map(|i| grid[r][i]));
            let up = look((0..r).rev().map(|i| grid[i][c]));
            let down = look((r + 1..rows).map(|i| grid[i][c]));
            best = best.max(left + right + up + down);
        }
    }
    best
}
