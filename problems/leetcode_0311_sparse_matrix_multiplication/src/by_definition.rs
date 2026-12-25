//! Po definiciji: svako polje rezultata je zbir proizvoda reda i kolone.

/// Red prve tabele se sparuje sa kolonom druge, broj po broj.
pub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let cols = mat2[0].len();
    // i-ti broj reda ide uz i-ti broj kolone; većina proizvoda je nula
    let cell = |row: &[i32], col: usize| {
        let pairs = row.iter().zip(&mat2);
        pairs.map(|(a, other)| a * other[col]).sum::<i32>()
    };
    mat1.iter()
        .map(|row| (0..cols).map(|col| cell(row, col)).collect())
        .collect()
}
