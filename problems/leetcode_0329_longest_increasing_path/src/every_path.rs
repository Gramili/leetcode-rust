//! Svi putevi: iz svakog polja se isproba svaki rastući put do kraja.
//! Vreme O(m · n · 3^L), gde je L dužina najdužeg puta; memorija O(L).

pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {
    /// Dužina najdužeg rastućeg puta koji kreće iz polja (r, c).
    fn from(matrix: &[Vec<i32>], r: usize, c: usize) -> i32 {
        let mut best = 0;
        // Za r = 0 oduzimanje daje najveći usize, a tog reda nema.
        for (y, x) in [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ] {
            let next = matrix.get(y).and_then(|row| row.get(x));
            if next.is_some_and(|&value| value > matrix[r][c]) {
                best = best.max(from(matrix, y, x));
            }
        }
        // Najbolji nastavak, i ovo polje.
        best + 1
    }

    let mut longest = 0;
    for r in 0..matrix.len() {
        for c in 0..matrix[r].len() {
            longest = longest.max(from(&matrix, r, c));
        }
    }
    longest
}
