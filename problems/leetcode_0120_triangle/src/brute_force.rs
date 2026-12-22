//! Gruba sila: prođi svaki put od vrha do dna i uzmi najmanji zbir.
//! Vreme O(2ⁿ), memorija O(n) za rekurziju.

pub fn minimum_total(triangle: Vec<Vec<i32>>) -> i32 {
    /// Najmanji zbir od mesta `col` u prvom od preostalih redova do dna.
    fn best(rows: &[Vec<i32>], col: usize) -> i32 {
        // Ispod dna nema ničega, pa se ništa više ne plaća.
        let Some((row, below)) = rows.split_first() else {
            return 0;
        };
        // Sa mesta col se silazi na isto mesto ili na jedno desno.
        let left = best(below, col);
        let right = best(below, col + 1);
        row[col] + left.min(right)
    }

    best(&triangle, 0)
}
