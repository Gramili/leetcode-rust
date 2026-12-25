//! Svako polje se isproba kao mesto susreta, i saberu se svi putevi.
//! Vreme O(m² · n²), memorija O(m · n).

/// Zbir koraka od svih kuća do svakog polja, i najmanji od njih.
pub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {
    // Spisak kuća: prazna polja ne hodaju nikud.
    let mut homes = Vec::new();
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == 1 {
                homes.push((r as i32, c as i32));
            }
        }
    }
    let mut best = i32::MAX;
    for r in 0..grid.len() as i32 {
        for c in 0..grid[0].len() as i32 {
            // Put po tabeli: razlika redova plus razlika kolona.
            let steps = |&(y, x): &(i32, i32)| (y - r).abs() + (x - c).abs();
            let total = homes.iter().map(steps).sum::<i32>();
            best = best.min(total);
        }
    }
    best
}
