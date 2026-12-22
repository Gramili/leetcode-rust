//! Gruba sila: svako polje je gornji levi ugao kvadrata koji raste dok može.
//! Vreme O(m · n · min(m, n)²), dodatna memorija O(1).

pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    let mut best = 0;
    for r in 0..rows {
        for c in 0..cols {
            let mut side = 0;
            // Kvadrat strane `side` je pun. Za jednu stranu veći se
            // proverava samo novi donji red i nova desna kolona.
            while r + side < rows
                && c + side < cols
                && (0..=side).all(|i| matrix[r + side][c + i] == '1')
                && (0..=side).all(|i| matrix[r + i][c + side] == '1')
            {
                side += 1;
            }
            best = best.max(side);
        }
    }
    // Traži se površina, a ne strana.
    (best * best) as i32
}
