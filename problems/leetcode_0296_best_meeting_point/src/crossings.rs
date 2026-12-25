//! Koliko ljudi mora da pređe svaku liniju između dva reda ili kolone.
//! Vreme O(m · n), memorija O(m + n).

/// Mesto susreta se i ne traži: broje se samo prelasci preko linija.
pub fn min_total_distance(grid: Vec<Vec<i32>>) -> i32 {
    /// Preko svake linije prelazi ona strana na kojoj je manje kuća.
    fn crossings(counts: &[i32], homes: i32) -> i32 {
        let mut before = 0;
        let mut total = 0;
        for count in counts {
            before += count;
            // Iza poslednjeg nema nikoga, pa tu dodaje nulu.
            total += before.min(homes - before);
        }
        total
    }

    let mut in_row = vec![0; grid.len()];
    let mut in_col = vec![0; grid[0].len()];
    for (row, row_count) in grid.iter().zip(&mut in_row) {
        // Polje je 1 ili 0, pa je zbir reda broj kuća u njemu.
        *row_count = row.iter().sum();
        // Kolone se broje usput, i dalje čitajući red po red.
        for (cell, col_count) in row.iter().zip(&mut in_col) {
            *col_count += cell;
        }
    }
    let homes = in_row.iter().sum();
    crossings(&in_row, homes) + crossings(&in_col, homes)
}
