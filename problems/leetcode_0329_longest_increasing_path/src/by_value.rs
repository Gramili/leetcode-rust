//! Po veličini: polja se urede od najmanjeg broja, pa su pri računanju
//! svakog manji susedi već gotovi.
//! Vreme O(m · n log(m · n)); memorija O(m · n).

pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {
    let cols = matrix[0].len();
    // Broj polja i vrednost u jednom u64: poredi se prvo vrednost.
    let mut order: Vec<u64> = matrix
        .iter()
        .flatten()
        .enumerate()
        .map(|(at, &value)| (value as u64) << 32 | at as u64)
        .collect();
    order.sort_unstable();

    // Najduži put koji se završava u polju; nula znači „još nije na redu“.
    let mut ending = vec![vec![0; cols]; matrix.len()];
    let mut longest = 0;
    for key in order {
        let at = key as u32 as usize;
        let (r, c) = (at / cols, at % cols);
        let mut best = 0;
        for (y, x) in [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ] {
            let next = matrix.get(y).and_then(|row| row.get(x));
            // Jednak sused je možda već obrađen, a na put ne sme.
            if next.is_some_and(|&value| value < matrix[r][c]) {
                best = best.max(ending[y][x]);
            }
        }
        ending[r][c] = best + 1;
        longest = longest.max(best + 1);
    }
    longest
}
