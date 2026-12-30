//! Četiri prolaza: svaki za sva polja doda ono što se vidi u jednom smeru.
//! Vreme O(m · n), memorija O(m · n).

pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {
    /// Brojač posle još jednog polja: zid ga vraća na nulu, `E` ga uveća.
    fn step(count: i32, cell: char) -> i32 {
        match cell {
            'W' => 0,
            'E' => count + 1,
            _ => count,
        }
    }

    let (rows, cols) = (grid.len(), grid[0].len());
    // zbir onoga što se sa polja vidi u do sada obrađenim smerovima
    let mut seen = vec![vec![0; cols]; rows];

    // vodoravno: jedan brojač ide kroz red
    for (row, sums) in grid.iter().zip(&mut seen) {
        let mut left = 0;
        for c in 0..cols {
            left = step(left, row[c]);
            sums[c] += left;
        }
        let mut right = 0;
        for c in (0..cols).rev() {
            right = step(right, row[c]);
            sums[c] += right;
        }
    }

    // uspravno: brojač za svaku kolonu, a čita se i dalje po redovima
    let mut above = vec![0; cols];
    for r in 0..rows {
        for c in 0..cols {
            above[c] = step(above[c], grid[r][c]);
            seen[r][c] += above[c];
        }
    }
    let mut below = vec![0; cols];
    let mut best = 0;
    for r in (0..rows).rev() {
        for c in 0..cols {
            below[c] = step(below[c], grid[r][c]);
            // ovo je četvrti smer, pa je zbir za polje gotov
            if grid[r][c] == '0' {
                best = best.max(seen[r][c] + below[c]);
            }
        }
    }
    best
}
