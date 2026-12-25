//! Pamćenje: isto pitanje, ali se odgovor za svako polje zapiše i posle
//! samo čita.
//! Vreme O(m · n); memorija O(m · n), od toga i dubina rekurzije.

pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {
    /// Dužina najdužeg rastućeg puta koji kreće iz polja (r, c).
    fn from(matrix: &[Vec<i32>], known: &mut [Vec<i32>], r: usize, c: usize) -> i32 {
        // Svaki put ima bar jedno polje, pa nula znači „nije računato“.
        if known[r][c] != 0 {
            return known[r][c];
        }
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
                best = best.max(from(matrix, known, y, x));
            }
        }
        known[r][c] = best + 1;
        best + 1
    }

    let mut known = vec![vec![0; matrix[0].len()]; matrix.len()];
    let mut longest = 0;
    for r in 0..matrix.len() {
        for c in 0..matrix[r].len() {
            longest = longest.max(from(&matrix, &mut known, r, c));
        }
    }
    longest
}
