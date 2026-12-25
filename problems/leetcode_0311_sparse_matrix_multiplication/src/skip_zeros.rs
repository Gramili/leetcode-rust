//! Preskoči nule: broj iz prve tabele množi ceo jedan red druge.

/// Nula u prvoj tabeli ne doprinosi ničemu, pa se njen red ni ne čita.
pub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let mut result = vec![vec![0; mat2[0].len()]; mat1.len()];
    for (row, sums) in mat1.iter().zip(&mut result) {
        // k-ti broj reda uvek ide uz k-ti red druge tabele
        for (&a, other) in row.iter().zip(&mat2) {
            if a == 0 {
                continue; // ušteda: ceo red proizvoda odjednom
            }
            for (sum, &b) in sums.iter_mut().zip(other) {
                *sum += a * b;
            }
        }
    }
    result
}
