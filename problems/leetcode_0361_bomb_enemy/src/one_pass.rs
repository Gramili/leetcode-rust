//! Jedan prolaz: broj za deonicu reda i po jedan za deonicu svake kolone.
//! Računaju se unapred, samo na početku deonice. O(m · n), memorija O(n).

pub fn max_killed_enemies(grid: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    let mut row_hits = 0;
    let mut col_hits = vec![0; cols];
    let mut best = 0;
    for r in 0..rows {
        for c in 0..cols {
            if grid[r][c] == 'W' {
                continue;
            }
            // levo je zid ili ivica: ovde počinje nova deonica reda
            if c == 0 || grid[r][c - 1] == 'W' {
                let ahead = grid[r][c..].iter();
                let part = ahead.take_while(|&&cell| cell != 'W');
                row_hits = part.filter(|&&cell| cell == 'E').count();
            }
            // iznad je zid ili ivica: nova deonica kolone
            if r == 0 || grid[r - 1][c] == 'W' {
                let ahead = grid[r..].iter().map(|row| row[c]);
                let part = ahead.take_while(|&cell| cell != 'W');
                col_hits[c] = part.filter(|&cell| cell == 'E').count();
            }
            // oba broja važe do sledećeg zida, pa se ovde samo saberu
            if grid[r][c] == '0' {
                best = best.max(row_hits + col_hits[c]);
            }
        }
    }
    best as i32
}
