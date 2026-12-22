//! Cela tabela: za svako polje strana najvećeg kvadrata kome je ono donji
//! desni ugao. Vreme O(m · n), memorija O(m · n).

pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    // Red i kolona nula stoje ispred mreže, pa i polja na ivici imaju
    // sva tri suseda. Polje (r, c) mreže je zato na (r + 1, c + 1).
    let mut side = vec![vec![0; cols + 1]; rows + 1];
    let mut best = 0;
    for r in 0..rows {
        for c in 0..cols {
            // U mreži su znakovi, pa se poredi sa znakom, ne sa brojem.
            if matrix[r][c] == '1' {
                let (above, left) = (side[r][c + 1], side[r + 1][c]);
                let corner = side[r][c];
                // Najmanji od tri suseda određuje dokle kvadrat može.
                side[r + 1][c + 1] = 1 + above.min(left).min(corner);
                best = best.max(side[r + 1][c + 1]);
            }
            // Za '0' ostaje nula, jer se na njoj ne završava ništa.
        }
    }
    best * best
}
