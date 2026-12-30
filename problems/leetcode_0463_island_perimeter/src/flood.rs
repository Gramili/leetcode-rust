//! Obiđi ostrvo iz prvog nađenog polja kopna i broj svaki pogled koji
//! padne u vodu ili van mreže.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    // Prvo kopno na koje se naiđe čitanjem red po red.
    let first = grid.iter().enumerate().find_map(|(r, row)| {
        let c = row.iter().position(|&cell| cell == 1)?;
        Some((r, c))
    });
    let Some((r, c)) = first else { return 0 };
    let mut seen = vec![vec![false; cols]; rows];
    let mut stack = vec![(r, c)];
    seen[r][c] = true;
    let mut fence = 0;
    while let Some((r, c)) = stack.pop() {
        for (y, x) in [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ] {
            // wrapping_sub ispod nule da ogroman broj, pa polje iznad
            // prvog reda padne na istoj proveri kao ono ispod poslednjeg.
            if y >= rows || x >= cols || grid[y][x] == 0 {
                // Pogled preko ove stranice ne vidi kopno: tu je ograda.
                fence += 1;
            } else if !seen[y][x] {
                // Oznaka ide pre steka, da polje ne uđe dvaput.
                seen[y][x] = true;
                stack.push((y, x));
            }
        }
    }
    fence
}
